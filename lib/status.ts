import { STATUS_SEVERITY } from "@/lib/config"
import type { Dam, DamStatus, Reading, RuleMetric, ShownStatus, StatusRule } from "@/lib/types"

export type ReadingValues = Record<RuleMetric, number | null>

export interface StatusResult {
  status: DamStatus
  source: "manual" | "rule" | "none"
  matched: StatusRule[]
}

const NO_VALUES: ReadingValues = {
  water_level_ft: null,
  capacity_pct: null,
  storage_mcm: null,
  inflow: null,
  outflow: null,
  gates_open: null,
}

export function currentValues(reading: ReadingValues | null, gatesOpenNow: number | null): ReadingValues | null {
  if (gatesOpenNow === null) return reading
  return { ...NO_VALUES, ...reading, gates_open: gatesOpenNow }
}

function metricValue(reading: ReadingValues, metric: RuleMetric): number | null {
  const value = reading[metric]
  return value === null || value === undefined ? null : Number(value)
}

export function ruleMatches(rule: Pick<StatusRule, "metric" | "operator" | "value">, reading: ReadingValues) {
  const value = metricValue(reading, rule.metric)
  if (value === null || Number.isNaN(value)) return false
  return rule.operator === "gte" ? value >= Number(rule.value) : value < Number(rule.value)
}

export function evaluateRules(rules: StatusRule[], reading: ReadingValues | null): StatusResult {
  if (!reading) return { status: "normal", source: "none", matched: [] }
  const matched = rules.filter((rule) => ruleMatches(rule, reading))
  if (matched.length === 0) return { status: "normal", source: "none", matched }
  const worst = matched.reduce((a, b) => (STATUS_SEVERITY[b.status] > STATUS_SEVERITY[a.status] ? b : a))
  return { status: worst.status, source: "rule", matched }
}

export function computeStatus(
  dam: Pick<Dam, "manual_status">,
  rules: StatusRule[],
  reading: ReadingValues | null,
): StatusResult {
  if (dam.manual_status) return { status: dam.manual_status, source: "manual", matched: [] }
  return evaluateRules(rules, reading)
}

export function shownStatus(dam: Pick<Dam, "status" | "manual_status">, latest: Reading | null | undefined): ShownStatus {
  return latest || dam.manual_status || dam.status !== "normal" ? dam.status : "unknown"
}

export function capacityPercent(
  storageMcm: number | null | undefined,
  capacityAtFslMcm: number | null | undefined,
): number | null {
  if (storageMcm == null || !capacityAtFslMcm) return null
  return Math.round((Number(storageMcm) / Number(capacityAtFslMcm)) * 1000) / 10
}

export function suggestedRules(dam: Pick<Dam, "fsl_ft" | "hfl_ft">) {
  const rules: Pick<StatusRule, "status" | "metric" | "operator" | "value">[] = [
    { status: "caution", metric: "capacity_pct", operator: "gte", value: 95 },
  ]
  if (dam.fsl_ft != null) rules.push({ status: "caution", metric: "water_level_ft", operator: "gte", value: Number(dam.fsl_ft) })
  if (dam.hfl_ft != null) rules.push({ status: "critical", metric: "water_level_ft", operator: "gte", value: Number(dam.hfl_ft) })
  return rules
}
