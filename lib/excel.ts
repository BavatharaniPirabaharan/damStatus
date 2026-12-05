import "server-only"
import ExcelJS from "exceljs"
import { UNITS } from "@/lib/config"
import { getDictionary } from "@/lib/i18n"
import { colomboPartsToIso, isoToColomboLocal } from "@/lib/time"
import type { DamStatus, Gate } from "@/lib/types"

export const MAX_IMPORT_ROWS = 5000
const DEFAULT_HOUR = 8

type ColumnKey =
  | "tank"
  | "date"
  | "time"
  | "water_level_ft"
  | "storage_mcm"
  | "capacity_pct"
  | "inflow"
  | "outflow"
  | "gates"
  | "note"

const COLUMNS: { key: ColumnKey; header: string; aliases: string[]; width: number; hint: string }[] = [
  { key: "tank", header: "Tank", aliases: ["tank", "tank name", "dam", "dam name", "reservoir"], width: 28, hint: "Pick from the list" },
  { key: "date", header: "Date", aliases: ["date", "reading date"], width: 14, hint: "YYYY-MM-DD or DD/MM/YYYY" },
  { key: "time", header: "Time", aliases: ["time", "reading time"], width: 10, hint: "24-hour, e.g. 14:30" },
  { key: "water_level_ft", header: `Water level (${UNITS.level})`, aliases: ["water level", "level"], width: 16, hint: "" },
  { key: "storage_mcm", header: `Storage (${UNITS.storage})`, aliases: ["storage"], width: 16, hint: "" },
  { key: "capacity_pct", header: "Capacity (%)", aliases: ["capacity", "capacity %", "percent"], width: 14, hint: "Leave empty to work it out from storage" },
  { key: "inflow", header: `Inflow (${UNITS.flow})`, aliases: ["inflow"], width: 16, hint: "" },
  { key: "outflow", header: `Outflow (${UNITS.flow})`, aliases: ["outflow", "spill", "discharge", "outflow / spill"], width: 16, hint: "" },
  { key: "gates", header: "Gates open", aliases: ["gates open", "open gates", "gates"], width: 22, hint: "e.g. Gate 1, Gate 3 — empty means all closed" },
  { key: "note", header: "Note", aliases: ["note", "notes", "remarks", "comment"], width: 30, hint: "" },
]

export interface TemplateDam {
  id: string
  name: string
  district_name: string
  gates: Pick<Gate, "label">[]
}

function styleHeader(row: ExcelJS.Row) {
  row.font = { bold: true, color: { argb: "FFFFFFFF" } }
  row.alignment = { vertical: "middle", wrapText: true }
  row.height = 24
  row.eachCell((cell) => {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1D5C96" } }
  })
}

export async function buildTemplate(dams: TemplateDam[]) {
  const wb = new ExcelJS.Workbook()
  wb.creator = "Dam Status"

  const sheet = wb.addWorksheet("Readings", { views: [{ state: "frozen", ySplit: 1 }] })
  sheet.columns = COLUMNS.map((c) => ({ header: c.header, key: c.key, width: c.width }))
  styleHeader(sheet.getRow(1))

  const tanks = wb.addWorksheet("Tanks")
  tanks.columns = [
    { header: "Tank", key: "name", width: 30 },
    { header: "District", key: "district", width: 16 },
    { header: "Gate names (write these in 'Gates open')", key: "gates", width: 50 },
  ]
  styleHeader(tanks.getRow(1))
  dams.forEach((d) => tanks.addRow({ name: d.name, district: d.district_name, gates: d.gates.map((g) => g.label).join(", ") }))

  const lastTankRow = Math.max(2, dams.length + 1)
  for (let r = 2; r <= 501; r++) {
    sheet.getCell(r, 1).dataValidation = {
      type: "list",
      allowBlank: true,
      formulae: [`Tanks!$A$2:$A$${lastTankRow}`],
      showErrorMessage: true,
      errorTitle: "Unknown tank",
      error: "Pick a tank from the list.",
    }
    sheet.getCell(r, 2).numFmt = "yyyy-mm-dd"
    sheet.getCell(r, 3).numFmt = "hh:mm"
  }

  const help = wb.addWorksheet("How to fill")
  help.getColumn(1).width = 26
  help.getColumn(2).width = 70
  help.addRow(["How to fill the Readings sheet"]).font = { bold: true, size: 14 }
  help.addRow([])
  help.addRow(["One row = one reading for one tank at one date and time."])
  help.addRow(["Fill at least one measurement (water level, storage, capacity, inflow or outflow)."])
  help.addRow([`If you leave Time empty, ${DEFAULT_HOUR}:00 AM is used.`])
  help.addRow(["Uploading the same tank, date and time again replaces the old reading."])
  help.addRow([])
  COLUMNS.forEach((c) => help.addRow([c.header, c.hint]))
  help.getRow(1).height = 22

  return Buffer.from(await wb.xlsx.writeBuffer())
}

export interface ParsedReading {
  row: number
  dam_id: string
  dam_name: string
  recorded_at: string
  water_level_ft: number | null
  storage_mcm: number | null
  capacity_pct: number | null
  inflow: number | null
  outflow: number | null
  open_gate_labels: string[]
  note: string | null
}

export interface ParseResult {
  rows: ParsedReading[]
  errors: { row: number; message: string }[]
}

function plain(value: ExcelJS.CellValue): unknown {
  if (value === null || value === undefined) return null
  if (value instanceof Date) return value
  if (typeof value === "object") {
    if ("result" in value) return plain(value.result as ExcelJS.CellValue)
    if ("richText" in value) return value.richText.map((r) => r.text).join("")
    if ("text" in value) return String(value.text)
    if ("error" in value) return null
  }
  return value
}

function asText(value: unknown) {
  if (value === null || value === undefined) return ""
  if (value instanceof Date) return value.toISOString()
  return String(value).trim()
}

function asNumber(value: unknown, label: string, errors: string[]): number | null {
  if (value === null || value === undefined || value === "") return null
  const n = typeof value === "number" ? value : Number(String(value).replace(/,/g, "").trim())
  if (!Number.isFinite(n)) {
    errors.push(`${label} "${asText(value)}" is not a number`)
    return null
  }
  return n
}

function excelSerialToDate(serial: number) {
  return new Date(Math.round((serial - 25569) * 86_400_000))
}

function parseDate(value: unknown): { y: number; m: number; d: number; time?: { h: number; min: number } } | null {
  if (value instanceof Date) {
    const time = value.getUTCHours() || value.getUTCMinutes() ? { h: value.getUTCHours(), min: value.getUTCMinutes() } : undefined
    return { y: value.getUTCFullYear(), m: value.getUTCMonth() + 1, d: value.getUTCDate(), time }
  }
  if (typeof value === "number" && value > 20000) return parseDate(excelSerialToDate(value))
  const s = asText(value)
  let match = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/)
  if (match) {
    const time = match[4] ? { h: Number(match[4]), min: Number(match[5]) } : undefined
    return { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]), time }
  }
  match = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})(?:\s+(\d{1,2}):(\d{2}))?/)
  if (match) {
    const time = match[4] ? { h: Number(match[4]), min: Number(match[5]) } : undefined
    return { y: Number(match[3]), m: Number(match[2]), d: Number(match[1]), time }
  }
  return null
}

function parseTime(value: unknown): { h: number; min: number } | null {
  if (value instanceof Date) return { h: value.getUTCHours(), min: value.getUTCMinutes() }
  if (typeof value === "number" && value >= 0 && value < 1) {
    const minutes = Math.round(value * 24 * 60)
    return { h: Math.floor(minutes / 60) % 24, min: minutes % 60 }
  }
  const s = asText(value).toLowerCase()
  const match = s.match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?$/)
  if (!match) return null
  let h = Number(match[1])
  const min = Number(match[2] ?? 0)
  const meridiem = match[3]?.replace(/\./g, "")
  if (meridiem === "pm" && h < 12) h += 12
  if (meridiem === "am" && h === 12) h = 0
  return { h, min }
}

function normalise(header: string) {
  return header
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

export async function parseReadings(
  buffer: ArrayBuffer,
  dams: { id: string; name: string; gates: Pick<Gate, "label">[] }[],
): Promise<ParseResult> {
  const wb = new ExcelJS.Workbook()
  try {
    await wb.xlsx.load(buffer)
  } catch {
    return { rows: [], errors: [{ row: 0, message: "This file could not be read. Save it as an Excel .xlsx file and try again." }] }
  }
  const sheet = wb.getWorksheet("Readings") ?? wb.worksheets[0]
  if (!sheet) return { rows: [], errors: [{ row: 0, message: "The file has no sheets." }] }

  const columnOf = new Map<ColumnKey, number>()
  sheet.getRow(1).eachCell((cell, col) => {
    const header = normalise(asText(plain(cell.value)))
    const match = COLUMNS.find((c) => c.aliases.includes(header))
    if (match && !columnOf.has(match.key)) columnOf.set(match.key, col)
  })
  const missing = (["tank", "date"] as ColumnKey[]).filter((k) => !columnOf.has(k))
  if (missing.length) {
    return {
      rows: [],
      errors: [{ row: 1, message: `The first row must have the column headings. Missing: ${missing.map((k) => COLUMNS.find((c) => c.key === k)!.header).join(", ")}.` }],
    }
  }

  const byName = new Map(dams.map((d) => [d.name.trim().toLowerCase(), d]))
  const rows: ParsedReading[] = []
  const errors: { row: number; message: string }[] = []
  const seen = new Set<string>()

  for (let r = 2; r <= sheet.rowCount; r++) {
    const row = sheet.getRow(r)
    const get = (key: ColumnKey) => (columnOf.has(key) ? plain(row.getCell(columnOf.get(key)!).value) : null)
    const values = COLUMNS.map((c) => get(c.key))
    if (values.every((v) => v === null || asText(v) === "")) continue
    if (rows.length + errors.length >= MAX_IMPORT_ROWS) {
      errors.push({ row: r, message: `Only ${MAX_IMPORT_ROWS} rows can be uploaded at once. Split the file.` })
      break
    }

    const problems: string[] = []
    const tankName = asText(get("tank"))
    const dam = byName.get(tankName.toLowerCase())
    if (!tankName) problems.push("Tank is empty")
    else if (!dam) problems.push(`"${tankName}" is not one of your tanks`)

    const date = parseDate(get("date"))
    if (!date) problems.push(`Date "${asText(get("date"))}" is not a date`)
    const timeCell = get("time")
    const time = asText(timeCell) ? parseTime(timeCell) : (date?.time ?? { h: DEFAULT_HOUR, min: 0 })
    if (!time) problems.push(`Time "${asText(timeCell)}" is not a time`)
    const recordedAt = date && time ? colomboPartsToIso(date.y, date.m, date.d, time.h, time.min) : null
    if (date && time && !recordedAt) problems.push("Date or time is not valid")
    if (recordedAt && new Date(recordedAt).getTime() > Date.now() + 60 * 60 * 1000) problems.push("Date is in the future")

    const measurement = {
      water_level_ft: asNumber(get("water_level_ft"), "Water level", problems),
      storage_mcm: asNumber(get("storage_mcm"), "Storage", problems),
      capacity_pct: asNumber(get("capacity_pct"), "Capacity", problems),
      inflow: asNumber(get("inflow"), "Inflow", problems),
      outflow: asNumber(get("outflow"), "Outflow", problems),
    }
    if (Object.values(measurement).every((v) => v === null) && problems.length === 0) {
      problems.push("No measurement filled in")
    }
    if (measurement.capacity_pct !== null && (measurement.capacity_pct < 0 || measurement.capacity_pct > 200)) {
      problems.push("Capacity must be between 0 and 200 %")
    }

    const openLabels: string[] = []
    const gatesText = asText(get("gates"))
    if (dam && gatesText && !/^(none|no|0|-|closed|all closed)$/i.test(gatesText)) {
      for (const part of gatesText.split(/[,;/]+/).map((p) => p.trim()).filter(Boolean)) {
        const gate =
          dam.gates.find((g) => g.label.toLowerCase() === part.toLowerCase()) ??
          dam.gates.find((g) => g.label.toLowerCase() === `gate ${part}`.toLowerCase())
        if (gate) openLabels.push(gate.label)
        else problems.push(`"${part}" is not a gate of ${dam.name}`)
      }
    }

    if (dam && recordedAt) {
      const key = `${dam.id}|${recordedAt}`
      if (seen.has(key)) problems.push("Same tank, date and time appears twice")
      seen.add(key)
    }

    if (problems.length > 0 || !dam || !recordedAt) {
      errors.push({ row: r, message: problems.join("; ") })
      continue
    }
    rows.push({
      row: r,
      dam_id: dam.id,
      dam_name: dam.name,
      recorded_at: recordedAt,
      ...measurement,
      open_gate_labels: [...new Set(openLabels)],
      note: asText(get("note")) || null,
    })
  }

  return { rows, errors }
}

export interface ExportReading {
  dam_name: string
  district_name: string
  recorded_at: string
  water_level_ft: number | null
  storage_mcm: number | null
  capacity_pct: number | null
  inflow: number | null
  outflow: number | null
  gates_open: number
  open_gate_labels: string[]
  status: string | null
  source: string
  note: string | null
}

export interface ExportSummary {
  dam_name: string
  district_name: string
  readings: number
  first: string | null
  last: string | null
  min_level: number | null
  max_level: number | null
  avg_level: number | null
  max_capacity: number | null
  max_inflow: number | null
  max_outflow: number | null
  normal: number
  caution: number
  critical: number
  status_changes: number
  current_status: string
}

export interface ExportEvent {
  dam_name: string
  created_at: string
  from_status: string | null
  to_status: string
  reason: string
  changed_by: string | null
}

function localStamp(iso: string | null) {
  return iso ? isoToColomboLocal(iso).replace("T", " ") : ""
}

const STATUS_NAMES = getDictionary("en").status

function statusName(status: string | null) {
  return status ? (STATUS_NAMES[status as DamStatus] ?? status) : ""
}

export async function buildExport(opts: {
  title: string
  summary: ExportSummary[]
  readings: ExportReading[]
  events: ExportEvent[]
}) {
  const wb = new ExcelJS.Workbook()
  wb.creator = "Dam Status"

  const summary = wb.addWorksheet("Summary", { views: [{ state: "frozen", ySplit: 3 }] })
  summary.addRow([opts.title]).font = { bold: true, size: 14 }
  summary.addRow([`Times are Sri Lanka time. Generated ${localStamp(new Date().toISOString())}.`])
  const summaryHeader = [
    "Tank",
    "District",
    "Readings",
    "First reading",
    "Last reading",
    `Lowest level (${UNITS.level})`,
    `Highest level (${UNITS.level})`,
    `Average level (${UNITS.level})`,
    "Highest capacity (%)",
    `Highest inflow (${UNITS.flow})`,
    `Highest outflow (${UNITS.flow})`,
    "Readings at Normal",
    "Readings at Caution",
    "Readings at Critical",
    "Status changes",
    "Status now",
  ]
  styleHeader(summary.addRow(summaryHeader))
  opts.summary.forEach((s) =>
    summary.addRow([
      s.dam_name,
      s.district_name,
      s.readings,
      localStamp(s.first),
      localStamp(s.last),
      s.min_level,
      s.max_level,
      s.avg_level,
      s.max_capacity,
      s.max_inflow,
      s.max_outflow,
      s.normal,
      s.caution,
      s.critical,
      s.status_changes,
      statusName(s.current_status),
    ]),
  )
  summaryHeader.forEach((_, i) => (summary.getColumn(i + 1).width = i < 2 ? 24 : 16))

  const readings = wb.addWorksheet("Readings", { views: [{ state: "frozen", ySplit: 1 }] })
  readings.columns = [
    { header: "Tank", key: "dam", width: 26 },
    { header: "District", key: "district", width: 14 },
    { header: "Date & time", key: "time", width: 18 },
    { header: `Water level (${UNITS.level})`, key: "level", width: 15 },
    { header: `Storage (${UNITS.storage})`, key: "storage", width: 15 },
    { header: "Capacity (%)", key: "capacity", width: 13 },
    { header: `Inflow (${UNITS.flow})`, key: "inflow", width: 15 },
    { header: `Outflow (${UNITS.flow})`, key: "outflow", width: 15 },
    { header: "Gates open", key: "gates_open", width: 11 },
    { header: "Which gates", key: "gate_labels", width: 22 },
    { header: "Status", key: "status", width: 11 },
    { header: "Entered by", key: "source", width: 11 },
    { header: "Note", key: "note", width: 30 },
  ]
  styleHeader(readings.getRow(1))
  opts.readings.forEach((r) =>
    readings.addRow({
      dam: r.dam_name,
      district: r.district_name,
      time: localStamp(r.recorded_at),
      level: r.water_level_ft,
      storage: r.storage_mcm,
      capacity: r.capacity_pct,
      inflow: r.inflow,
      outflow: r.outflow,
      gates_open: r.gates_open,
      gate_labels: r.open_gate_labels.join(", "),
      status: statusName(r.status),
      source: r.source === "excel" ? "Excel" : "Form",
      note: r.note ?? "",
    }),
  )

  const events = wb.addWorksheet("Status changes", { views: [{ state: "frozen", ySplit: 1 }] })
  events.columns = [
    { header: "Tank", key: "dam", width: 26 },
    { header: "When", key: "when", width: 18 },
    { header: "From", key: "from", width: 12 },
    { header: "To", key: "to", width: 12 },
    { header: "Why", key: "reason", width: 22 },
    { header: "Changed by", key: "by", width: 24 },
  ]
  styleHeader(events.getRow(1))
  const reasons: Record<string, string> = {
    manual: "Set by hand",
    rule: "Automatic rule",
    auto: "Back to normal (no rule matched)",
    reading: "New reading",
  }
  opts.events.forEach((e) =>
    events.addRow({
      dam: e.dam_name,
      when: localStamp(e.created_at),
      from: statusName(e.from_status),
      to: statusName(e.to_status),
      reason: reasons[e.reason] ?? e.reason,
      by: e.changed_by ?? "",
    }),
  )

  return Buffer.from(await wb.xlsx.writeBuffer())
}
