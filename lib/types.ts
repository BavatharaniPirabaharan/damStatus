export type DamStatus = "normal" | "caution" | "critical"
export type ShownStatus = DamStatus | "unknown"
export type UserRole = "admin" | "super_admin"
export type Language = "en" | "ta" | "si"

export type RuleMetric = "water_level_ft" | "capacity_pct" | "storage_mcm" | "inflow" | "outflow" | "gates_open"
export type RuleOperator = "lt" | "gte"

export interface District {
  id: string
  name: string
  sort_order: number
}

export interface Profile {
  id: string
  full_name: string
  email: string
  role: UserRole
  district_id: string | null
  is_active: boolean
  created_at: string
}

export interface Dam {
  id: string
  district_id: string
  name: string
  description: string | null
  image_url: string | null
  fsl_ft: number | null
  hfl_ft: number | null
  btl_ft: number | null
  capacity_at_fsl_mcm: number | null
  manual_status: DamStatus | null
  manual_status_note: string | null
  manual_status_set_at: string | null
  manual_status_set_by: string | null
  status: DamStatus
  status_changed_at: string
  created_at: string
}

export interface Gate {
  id: string
  dam_id: string
  label: string
  sort_order: number
  is_open: boolean
  opening_ft: number | null
  updated_at: string
}

export interface Reading {
  id: string
  dam_id: string
  recorded_at: string
  water_level_ft: number | null
  storage_mcm: number | null
  capacity_pct: number | null
  inflow: number | null
  outflow: number | null
  gates_open: number
  open_gate_labels: string[]
  status: DamStatus | null
  source: "manual" | "excel"
  note: string | null
  entered_by: string | null
  created_at: string
}

export interface StatusRule {
  id: string
  dam_id: string
  status: Exclude<DamStatus, "normal">
  metric: RuleMetric
  operator: RuleOperator
  value: number
  created_at: string
}

export interface StatusEvent {
  id: string
  dam_id: string
  from_status: DamStatus | null
  to_status: DamStatus
  reason: "manual" | "rule" | "reading" | "auto"
  changed_by: string | null
  emails_sent: number
  created_at: string
}

export interface Subscriber {
  id: string
  email: string
  language: Language
  district_ids: string[]
  token: string
  confirmed_at: string | null
  created_at: string
}

export interface DamWithLatest extends Dam {
  district_name: string
  gates: Gate[]
  latest: Reading | null
}
