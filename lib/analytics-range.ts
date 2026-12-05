import { colomboDateOnly, colomboLocalToIso } from "@/lib/time"

export const RANGE_PRESETS = [
  { days: 7, label: "Last 7 days" },
  { days: 30, label: "Last 30 days" },
  { days: 90, label: "Last 3 months" },
  { days: 365, label: "Last year" },
]
const DEFAULT_DAYS = 30
const DATE = /^\d{4}-\d{2}-\d{2}$/

export interface RangeQuery {
  dams?: string | string[]
  from?: string
  to?: string
}

export function parseRange(query: RangeQuery, allowedDamIds: string[]) {
  const today = colomboDateOnly(new Date())
  const defaultFrom = colomboDateOnly(new Date(Date.now() - DEFAULT_DAYS * 86_400_000))
  let fromDate = query.from && DATE.test(query.from) ? query.from : defaultFrom
  let toDate = query.to && DATE.test(query.to) ? query.to : today
  if (fromDate > toDate) [fromDate, toDate] = [toDate, fromDate]

  const requested = ([] as string[]).concat(query.dams ?? []).filter((id) => allowedDamIds.includes(id))
  const damIds = requested.length ? requested : allowedDamIds

  return {
    damIds,
    fromDate,
    toDate,
    from: colomboLocalToIso(`${fromDate}T00:00`)!,
    to: new Date(new Date(colomboLocalToIso(`${toDate}T23:59`)!).getTime() + 59_999).toISOString(),
  }
}

export function rangeSearch(range: { damIds: string[]; fromDate: string; toDate: string }, allCount: number) {
  const params = new URLSearchParams({ from: range.fromDate, to: range.toDate })
  if (range.damIds.length !== allCount) range.damIds.forEach((id) => params.append("dams", id))
  return params.toString()
}
