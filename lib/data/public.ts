import "server-only"
import { createAdminClient } from "@/lib/supabase/admin"
import { HISTORY_DAYS_PUBLIC } from "@/lib/config"
import type { Dam, DamWithLatest, District, Gate, Reading, StatusEvent } from "@/lib/types"

function db() {
  return createAdminClient()
}

export async function getDistricts(): Promise<District[]> {
  const { data, error } = await db().from("districts").select("id, name, sort_order").order("sort_order").order("name")
  if (error) throw error
  return data ?? []
}

export async function getDamsWithLatest(filter?: { districtIds?: string[] }): Promise<DamWithLatest[]> {
  const client = db()
  let damQuery = client.from("dams").select("*, districts(name, sort_order)").order("name")
  if (filter?.districtIds) damQuery = damQuery.in("district_id", filter.districtIds)
  const { data: dams, error } = await damQuery
  if (error) throw error
  if (!dams || dams.length === 0) return []

  const ids = dams.map((d) => d.id)
  const [{ data: gates, error: gErr }, { data: latest, error: lErr }] = await Promise.all([
    client.from("gates").select("*").in("dam_id", ids).order("sort_order").order("label"),
    client.from("latest_readings").select("*").in("dam_id", ids),
  ])
  if (gErr) throw gErr
  if (lErr) throw lErr

  type Joined = Dam & { districts: { name: string; sort_order: number } | null }
  return (dams as Joined[])
    .map(({ districts, ...dam }) => ({
      ...dam,
      district_name: districts?.name ?? "",
      district_order: districts?.sort_order ?? 0,
      gates: (gates ?? []).filter((g: Gate) => g.dam_id === dam.id),
      latest: (latest ?? []).find((r: Reading) => r.dam_id === dam.id) ?? null,
    }))
    .sort((a, b) => a.district_order - b.district_order || a.name.localeCompare(b.name))
    .map(({ district_order: _order, ...dam }) => dam)
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value)
}

export async function getDamName(id: string): Promise<string | null> {
  if (!isUuid(id)) return null
  const { data } = await db().from("dams").select("name").eq("id", id).maybeSingle()
  return data?.name ?? null
}

export async function findSubscriberByToken(token: string | undefined) {
  if (!isUuid(token)) return null
  const { data } = await db().from("subscribers").select("email, confirmed_at").eq("token", token).maybeSingle()
  return data as { email: string; confirmed_at: string | null } | null
}

export async function getDamDetail(id: string) {
  const client = db()
  const { data: dam, error } = await client.from("dams").select("*, districts(name)").eq("id", id).maybeSingle()
  if (error) throw error
  if (!dam) return null

  const since = new Date(Date.now() - HISTORY_DAYS_PUBLIC * 86_400_000).toISOString()
  const [gates, history, latest, events] = await Promise.all([
    client.from("gates").select("*").eq("dam_id", id).order("sort_order").order("label"),
    client
      .from("readings")
      .select("recorded_at, water_level_ft, capacity_pct, inflow, outflow")
      .eq("dam_id", id)
      .gte("recorded_at", since)
      .order("recorded_at"),
    client.from("latest_readings").select("*").eq("dam_id", id).maybeSingle(),
    client.from("status_events").select("*").eq("dam_id", id).order("created_at", { ascending: false }).limit(8),
  ])
  for (const r of [gates, history, latest, events]) if (r.error) throw r.error

  const { districts, ...rest } = dam as Dam & { districts: { name: string } | null }
  return {
    dam: { ...rest, district_name: districts?.name ?? "" },
    gates: (gates.data ?? []) as Gate[],
    latest: (latest.data ?? null) as Reading | null,
    history: (history.data ?? []) as Pick<Reading, "recorded_at" | "water_level_ft" | "capacity_pct" | "inflow" | "outflow">[],
    events: (events.data ?? []) as StatusEvent[],
  }
}
