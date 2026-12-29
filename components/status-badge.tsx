import { AlertTriangle, CheckCircle2, CircleHelp, OctagonAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ShownStatus } from "@/lib/types"

export const STATUS_STYLES: Record<ShownStatus, { soft: string; ink: string; solid: string; border: string; bar: string }> = {
  normal: {
    soft: "bg-normal-soft",
    ink: "text-normal-ink",
    solid: "bg-normal text-white",
    border: "border-normal",
    bar: "bg-normal",
  },
  caution: {
    soft: "bg-caution-soft",
    ink: "text-caution-ink",
    solid: "bg-caution text-foreground",
    border: "border-caution",
    bar: "bg-caution",
  },
  critical: {
    soft: "bg-critical-soft",
    ink: "text-critical-ink",
    solid: "bg-critical text-white",
    border: "border-critical",
    bar: "bg-critical",
  },
  unknown: {
    soft: "bg-muted",
    ink: "text-muted-foreground",
    solid: "bg-muted text-foreground",
    border: "border-border",
    bar: "bg-muted-foreground",
  },
}

const ICONS = { normal: CheckCircle2, caution: AlertTriangle, critical: OctagonAlert, unknown: CircleHelp }

export function StatusIcon({ status, className }: { status: ShownStatus; className?: string }) {
  const Icon = ICONS[status]
  return <Icon aria-hidden className={cn("shrink-0", className)} />
}

export function StatusBadge({
  status,
  label,
  size = "md",
  className,
}: {
  status: ShownStatus
  label: string
  size?: "sm" | "md" | "lg"
  className?: string
}) {
  const s = STATUS_STYLES[status]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap",
        s.soft,
        s.ink,
        s.border,
        size === "sm" && "px-2.5 py-0.5 text-sm",
        size === "md" && "px-3 py-1 text-base",
        size === "lg" && "px-4 py-1.5 text-lg",
        className,
      )}
    >
      <StatusIcon status={status} className={size === "lg" ? "size-5" : "size-4"} />
      {label}
    </span>
  )
}
