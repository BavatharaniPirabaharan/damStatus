import type { DamStatus } from "@/lib/types"

export const STATUS_LABEL: Record<DamStatus, string> = {
  normal: "Normal",
  caution: "Caution",
  critical: "Critical",
}

export const REASON_LABEL: Record<string, string> = {
  manual: "Set by hand",
  rule: "Automatic rule",
  auto: "Back to normal",
  reading: "New reading",
}
