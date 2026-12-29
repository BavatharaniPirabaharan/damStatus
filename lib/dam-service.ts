import "server-only"
import { after } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { computeStatus, currentValues } from "@/lib/status"
import { emailLayout, sendMany } from "@/lib/email"
import { env } from "@/lib/env"
import { UNITS } from "@/lib/config"
import { districtName, fmt, formatDateTime, formatNumber, getDictionary } from "@/lib/i18n"
import type { Dam, DamStatus, Reading, StatusRule, Subscriber } from "@/lib/types"

export async function loadStatusInputs(damId: string) {
  const db = createAdminClient()
  const [dam, rules, latest, gates] = await Promise.all([
    db.from("dams").select("*, districts(name)").eq("id", damId).single(),
    db.from("status_rules").select("*").eq("dam_id", damId),
    db.from("latest_readings").select("*").eq("dam_id", damId).maybeSingle(),
    db.from("gates").select("is_open").eq("dam_id", damId),
  ])
  if (dam.error) throw dam.error
  if (rules.error) throw rules.error
  if (latest.error) throw latest.error
  if (gates.error) throw gates.error
  const reading = latest.data as Reading | null
  const gateRows = gates.data ?? []
  const openNow = gateRows.length ? gateRows.filter((g) => g.is_open).length : null
  return {
    dam: dam.data as Dam & { districts: { name: string } | null },
    rules: (rules.data ?? []) as StatusRule[],
    latest: reading,
    values: currentValues(reading, openNow),
  }
}

export async function recomputeDamStatus(damId: string, changedBy: string | null) {
  const db = createAdminClient()
  const { dam, rules, latest, values } = await loadStatusInputs(damId)
  const result = computeStatus(dam, rules, values)
  if (result.status === dam.status) return { changed: false, status: result.status }

  const now = new Date().toISOString()
  const { error } = await db.from("dams").update({ status: result.status, status_changed_at: now }).eq("id", damId)
  if (error) throw error

  const { data: event } = await db
    .from("status_events")
    .insert({
      dam_id: damId,
      from_status: dam.status,
      to_status: result.status,
      reason: result.source === "manual" ? "manual" : result.source === "rule" ? "rule" : "auto",
      changed_by: changedBy,
    })
    .select("id")
    .single()

  // The new status goes on the site first, then the emails go out.
  after(async () => {
    const sent = await sendStatusAlerts({
      dam,
      district: dam.districts?.name ?? "",
      from: dam.status,
      to: result.status,
      latest,
      at: now,
    })
    if (sent && event) await db.from("status_events").update({ emails_sent: sent }).eq("id", event.id)
  })

  return { changed: true, status: result.status }
}

async function sendStatusAlerts(opts: {
  dam: Dam
  district: string
  from: DamStatus
  to: DamStatus
  latest: Reading | null
  at: string
}) {
  const db = createAdminClient()
  const { data } = await db.from("subscribers").select("*").not("confirmed_at", "is", null)
  const recipients = ((data ?? []) as Subscriber[]).filter(
    (s) => s.district_ids.length === 0 || s.district_ids.includes(opts.dam.district_id),
  )

  const messages = recipients.map((subscriber) => {
    const dict = getDictionary(subscriber.language)
    const vars = {
      dam: opts.dam.name,
      district: districtName(dict, opts.district),
      status: dict.status[opts.to],
      from: dict.status[opts.from],
      to: dict.status[opts.to],
      time: formatDateTime(opts.at, subscriber.language),
    }
    const paragraphs = [fmt(dict.emailAlertBody, vars), dict.statusHelp[opts.to]]
    if (opts.latest?.water_level_ft != null) {
      paragraphs.push(
        fmt(dict.emailAlertLevel, {
          level: `${formatNumber(opts.latest.water_level_ft, subscriber.language)} ${UNITS.level}`,
        }),
      )
    }
    const unsubscribeUrl = `${env.siteUrl()}/subscribe/unsubscribe?token=${subscriber.token}`
    const { html, text } = emailLayout({
      heading: fmt(dict.emailAlertHeading, vars),
      paragraphs,
      button: { label: dict.emailAlertView, url: `${env.siteUrl()}/dams/${opts.dam.id}` },
      footer: `<a href="${unsubscribeUrl}" style="color:#5b6675">${dict.emailUnsubscribe}</a>`,
    })
    return {
      to: subscriber.email,
      subject: fmt(dict.emailAlertSubject, vars),
      html,
      text: `${text}\n\n${dict.emailUnsubscribe}: ${unsubscribeUrl}`,
    }
  })
  return sendMany(messages)
}
