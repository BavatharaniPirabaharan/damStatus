export const SL_OFFSET = "+05:30"
const SL_OFFSET_MS = 5.5 * 60 * 60 * 1000

export function colomboLocalToIso(local: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(local)) return null
  const date = new Date(`${local.length === 16 ? `${local}:00` : local}${SL_OFFSET}`)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

export function isoToColomboLocal(iso: string | Date = new Date()): string {
  const shifted = new Date(new Date(iso).getTime() + SL_OFFSET_MS)
  return shifted.toISOString().slice(0, 16)
}

export function colomboPartsToIso(year: number, month: number, day: number, hour = 0, minute = 0): string | null {
  const pad = (n: number) => String(n).padStart(2, "0")
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour < 0 || hour > 23 || minute < 0 || minute > 59) return null
  const iso = colomboLocalToIso(`${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}`)
  if (!iso) return null
  const back = isoToColomboLocal(iso)
  return back.startsWith(`${year}-${pad(month)}-${pad(day)}`) ? iso : null
}

export function colomboDateOnly(iso: string | Date): string {
  return isoToColomboLocal(iso).slice(0, 10)
}

export function daysAgoIso(days: number) {
  return new Date(Date.now() - days * 86_400_000).toISOString()
}
