import type { DamStatus, RuleMetric, RuleOperator } from "@/lib/types"

export const UNITS = {
  level: "ft",
  storage: "MCM",
  flow: "MCM/hr",
  opening: "ft",
}

export const STATUS_ORDER: DamStatus[] = ["normal", "caution", "critical"]

export const STATUS_SEVERITY: Record<DamStatus, number> = {
  normal: 0,
  caution: 1,
  critical: 2,
}

export const METRICS: { value: RuleMetric; label: string; unit: string }[] = [
  { value: "water_level_ft", label: "Water level", unit: UNITS.level },
  { value: "capacity_pct", label: "Capacity", unit: "%" },
  { value: "storage_mcm", label: "Storage", unit: UNITS.storage },
  { value: "inflow", label: "Inflow", unit: UNITS.flow },
  { value: "outflow", label: "Outflow / spill", unit: UNITS.flow },
  { value: "gates_open", label: "Gates open", unit: "gates" },
]

export const OPERATORS: { value: RuleOperator; label: string }[] = [
  { value: "gte", label: "reaches or goes above" },
  { value: "lt", label: "drops below" },
]

export const PUBLIC_COPY_SECONDS = 60
export const HISTORY_DAYS_PUBLIC = 30
export const READINGS_PAGE_SIZE = 50
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const MAX_EXCEL_BYTES = 5 * 1024 * 1024

export function metricMeta(metric: RuleMetric) {
  return METRICS.find((m) => m.value === metric) ?? METRICS[0]
}

export function operatorLabel(operator: RuleOperator) {
  return OPERATORS.find((o) => o.value === operator)?.label ?? operator
}
