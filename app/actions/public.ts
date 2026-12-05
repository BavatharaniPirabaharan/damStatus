"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { z } from "zod"
import { createAdminClient } from "@/lib/supabase/admin"
import { emailLayout, sendMail } from "@/lib/email"
import { env } from "@/lib/env"
import { getDictionary, isLanguage, LANGUAGE_COOKIE } from "@/lib/i18n"
import { getLanguage } from "@/lib/i18n/server"

export async function setLanguage(formData: FormData) {
  const lang = formData.get("lang")
  if (!isLanguage(lang)) return
  ;(await cookies()).set(LANGUAGE_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" })
}

export type SubscribeState = { status: "idle" | "sent" | "invalid" | "failed" }

const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  districts: z.array(z.string().uuid()),
})

export async function subscribe(_prev: SubscribeState, formData: FormData): Promise<SubscribeState> {
  const parsed = subscribeSchema.safeParse({
    email: formData.get("email"),
    districts: formData.getAll("districts"),
  })
  if (!parsed.success) return { status: "invalid" }

  const lang = await getLanguage()
  const db = createAdminClient()
  const { data: existing } = await db.from("subscribers").select("*").eq("email", parsed.data.email).maybeSingle()

  let token: string
  if (existing) {
    const { data, error } = await db
      .from("subscribers")
      .update({ district_ids: parsed.data.districts, language: lang })
      .eq("id", existing.id)
      .select("token")
      .single()
    if (error) return { status: "failed" }
    token = data.token
    if (existing.confirmed_at) return { status: "sent" }
  } else {
    const { data, error } = await db
      .from("subscribers")
      .insert({ email: parsed.data.email, district_ids: parsed.data.districts, language: lang })
      .select("token")
      .single()
    if (error) return { status: "failed" }
    token = data.token
  }

  const dict = getDictionary(lang)
  const { html, text } = emailLayout({
    heading: dict.emailConfirmHeading,
    paragraphs: [dict.emailConfirmBody],
    button: { label: dict.emailConfirmButton, url: `${env.siteUrl()}/subscribe/confirm?token=${token}` },
  })
  const ok = await sendMail({ to: parsed.data.email, subject: dict.emailConfirmSubject, html, text })
  return { status: ok ? "sent" : "failed" }
}

const tokenSchema = z.string().uuid()

export async function confirmSubscription(formData: FormData) {
  const token = tokenSchema.safeParse(formData.get("token"))
  if (!token.success) redirect("/subscribe/confirm")
  await createAdminClient()
    .from("subscribers")
    .update({ confirmed_at: new Date().toISOString() })
    .eq("token", token.data)
    .is("confirmed_at", null)
  redirect(`/subscribe/confirm?token=${token.data}&done=1`)
}

export async function unsubscribe(formData: FormData) {
  const token = tokenSchema.safeParse(formData.get("token"))
  if (!token.success) redirect("/subscribe/unsubscribe")
  await createAdminClient().from("subscribers").delete().eq("token", token.data)
  redirect("/subscribe/unsubscribe?done=1")
}
