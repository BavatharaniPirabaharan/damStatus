import type { ShownStatus } from "@/lib/types"

export const STATUS_LABEL: Record<ShownStatus, string> = {
  normal: "Normal",
  caution: "Caution",
  critical: "Critical",
  unknown: "No data yet",
}

export const REASON_LABEL: Record<string, string> = {
  manual: "Set by hand",
  rule: "Automatic rule",
  auto: "Back to normal",
  reading: "New reading",
}
