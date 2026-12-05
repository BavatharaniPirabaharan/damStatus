import "server-only"
import { createAdminClient } from "@/lib/supabase/admin"
import { managedDistrictIds } from "@/lib/auth"
import { getDamsWithLatest } from "@/lib/data/public"
import { READINGS_PAGE_SIZE, STATUS_ORDER } from "@/lib/config"
import type { Dam, DamStatus, Gate, Profile, Reading, StatusEvent, StatusRule, Subscriber } from "@/lib/types"
import type { ExportEvent, ExportReading, ExportSummary } from "@/lib/excel"

export async function getManagedDams(profile: Profile) {
  const ids = managedDistrictIds(profile)
  const dams = await getDamsWithLatest(ids ? { districtIds: ids } : undefined)
  if (dams.length === 0) return []
  const { data: rules } = await createAdminClient()
    .from("status_rules")
    .select("dam_id")
    .in(
      "dam_id",
      dams.map((d) => d.id),
    )
  return dams.map((d) => ({ ...d, rule_count: (rules ?? []).filter((r) => r.dam_id === d.id).length }))
}

export async function getManagedDistricts(profile: Profile) {
  const db = createAdminClient()
  let query = db.from("districts").select("id, name, sort_order").order("sort_order").order("name")
  const ids = managedDistrictIds(profile)
  if (ids) query = query.in("id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"])
  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function getDamForAdmin(id: string, page = 1) {
  const db = createAdminClient()
  const { data: dam } = await db.from("dams").select("*, districts(name)").eq("id", id).maybeSingle()
  if (!dam) return null
  const from = (page - 1) * READINGS_PAGE_SIZE
  const [gates, rules, readings, events, setBy] = await Promise.all([
    db.from("gates").select("*").eq("dam_id", id).order("sort_order").order("label"),
    db.from("status_rules").select("*").eq("dam_id", id).order("created_at"),
    db
      .from("readings")
      .select("*", { count: "exact" })
      .eq("dam_id", id)
      .order("recorded_at", { ascending: false })
      .range(from, from + READINGS_PAGE_SIZE - 1),
    db.from("status_events").select("*").eq("dam_id", id).order("created_at", { ascending: false }).limit(10),
    dam.manual_status_set_by
      ? db.from("profiles").select("full_name").eq("id", dam.manual_status_set_by).maybeSingle()
      : Promise.resolve({ data: null }),
  ])
  const { districts, ...rest } = dam as Dam & { districts: { name: string } | null }
  return {
    dam: { ...rest, district_name: districts?.name ?? "" },
    gates: (gates.data ?? []) as Gate[],
    rules: (rules.data ?? []) as StatusRule[],
    readings: (readings.data ?? []) as Reading[],
    readingCount: readings.count ?? 0,
    events: (events.data ?? []) as StatusEvent[],
    manualSetBy: (setBy.data as { full_name: string } | null)?.full_name ?? null,
  }
}

export async function getUsers() {
  const { data, error } = await createAdminClient()
    .from("profiles")
    .select("*, districts(name)")
    .order("role", { ascending: false })
    .order("full_name")
  if (error) throw error
  return (data ?? []).map(({ districts, ...p }) => ({
    ...(p as Profile),
    district_name: (districts as { name: string } | null)?.name ?? null,
  }))
}

export async function getDistrictsWithCounts() {
  const db = createAdminClient()
  const [districts, dams, admins] = await Promise.all([
    db.from("districts").select("id, name, sort_order").order("sort_order").order("name"),
    db.from("dams").select("district_id"),
    db.from("profiles").select("district_id, full_name, is_active").eq("role", "admin"),
  ])
  if (districts.error) throw districts.error
  return (districts.data ?? []).map((d) => ({
    ...d,
    dam_count: (dams.data ?? []).filter((x) => x.district_id === d.id).length,
    admins: (admins.data ?? []).filter((a) => a.district_id === d.id),
  }))
}

export async function getSubscribers() {
  const { data, error } = await createAdminClient().from("subscribers").select("*").order("created_at", { ascending: false })
  if (error) throw error
  return (data ?? []) as Subscriber[]
}

export async function getActivity(profile: Profile, limit = 100) {
  const db = createAdminClient()
  const dams = await getManagedDams(profile)
  if (dams.length === 0) return []
  const { data, error } = await db
    .from("status_events")
    .select("*")
    .in(
      "dam_id",
      dams.map((d) => d.id),
    )
    .order("created_at", { ascending: false })
    .limit(limit)
  if (error) throw error
  const names = await profileNames((data ?? []).map((e) => e.changed_by))
  return ((data ?? []) as StatusEvent[]).map((e) => ({
    ...e,
    dam_name: dams.find((d) => d.id === e.dam_id)?.name ?? "",
    district_name: dams.find((d) => d.id === e.dam_id)?.district_name ?? "",
    changed_by_name: e.changed_by ? (names.get(e.changed_by) ?? null) : null,
  }))
}

async function profileNames(ids: (string | null)[]) {
  const unique = [...new Set(ids.filter((id): id is string => Boolean(id)))]
  if (unique.length === 0) return new Map<string, string>()
  const { data } = await createAdminClient().from("profiles").select("id, full_name").in("id", unique)
  return new Map((data ?? []).map((p) => [p.id, p.full_name]))
}

export interface AnalyticsRange {
  damIds: string[]
  from: string
  to: string
}

const ANALYTICS_ROW_LIMIT = 20000

export async function getAnalytics(profile: Profile, range: AnalyticsRange) {
  const dams = (await getManagedDams(profile)).filter((d) => range.damIds.includes(d.id))
  if (dams.length === 0) {
    return { dams, readings: [], events: [], summary: [], exportReadings: [], exportEvents: [], truncated: false }
  }
  const ids = dams.map((d) => d.id)
  const db = createAdminClient()
  const [readings, events] = await Promise.all([
    db
      .from("readings")
      .select("*")
      .in("dam_id", ids)
      .gte("recorded_at", range.from)
      .lte("recorded_at", range.to)
      .order("recorded_at")
      .limit(ANALYTICS_ROW_LIMIT),
    db
      .from("status_events")
      .select("*")
      .in("dam_id", ids)
      .gte("created_at", range.from)
      .lte("created_at", range.to)
      .order("created_at"),
  ])
  if (readings.error) throw readings.error
  if (events.error) throw events.error
  const rows = (readings.data ?? []) as Reading[]
  const evts = (events.data ?? []) as StatusEvent[]

  const round = (n: number | null) => (n === null ? null : Math.round(n * 100) / 100)
  const stat = (values: (number | null)[], fn: "min" | "max" | "avg") => {
    const nums = values.filter((v): v is number => v !== null).map(Number)
    if (nums.length === 0) return null
    if (fn === "min") return round(Math.min(...nums))
    if (fn === "max") return round(Math.max(...nums))
    return round(nums.reduce((a, b) => a + b, 0) / nums.length)
  }

  const summary: ExportSummary[] = dams.map((dam) => {
    const mine = rows.filter((r) => r.dam_id === dam.id)
    const counts = STATUS_ORDER.reduce(
      (acc, s) => ({ ...acc, [s]: mine.filter((r) => r.status === s).length }),
      {} as Record<DamStatus, number>,
    )
    return {
      dam_name: dam.name,
      district_name: dam.district_name,
      readings: mine.length,
      first: mine[0]?.recorded_at ?? null,
      last: mine.at(-1)?.recorded_at ?? null,
      min_level: stat(mine.map((r) => r.water_level_ft), "min"),
      max_level: stat(mine.map((r) => r.water_level_ft), "max"),
      avg_level: stat(mine.map((r) => r.water_level_ft), "avg"),
      max_capacity: stat(mine.map((r) => r.capacity_pct), "max"),
      max_inflow: stat(mine.map((r) => r.inflow), "max"),
      max_outflow: stat(mine.map((r) => r.outflow), "max"),
      normal: counts.normal,
      caution: counts.caution,
      critical: counts.critical,
      status_changes: evts.filter((e) => e.dam_id === dam.id).length,
      current_status: dam.status,
    }
  })

  const nameOf = (id: string) => dams.find((d) => d.id === id)
  const exportReadings: ExportReading[] = rows.map((r) => ({
    dam_name: nameOf(r.dam_id)?.name ?? "",
    district_name: nameOf(r.dam_id)?.district_name ?? "",
    recorded_at: r.recorded_at,
    water_level_ft: r.water_level_ft,
    storage_mcm: r.storage_mcm,
    capacity_pct: r.capacity_pct,
    inflow: r.inflow,
    outflow: r.outflow,
    gates_open: r.gates_open,
    open_gate_labels: r.open_gate_labels,
    status: r.status,
    source: r.source,
    note: r.note,
  }))
  const names = await profileNames(evts.map((e) => e.changed_by))
  const exportEvents: ExportEvent[] = evts.map((e) => ({
    dam_name: nameOf(e.dam_id)?.name ?? "",
    created_at: e.created_at,
    from_status: e.from_status,
    to_status: e.to_status,
    reason: e.reason,
    changed_by: e.changed_by ? (names.get(e.changed_by) ?? null) : null,
  }))

  return { dams, readings: rows, events: evts, summary, exportReadings, exportEvents, truncated: rows.length >= ANALYTICS_ROW_LIMIT }
}
