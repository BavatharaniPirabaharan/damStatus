import { DoorClosed, DoorOpen } from "lucide-react"
import { UNITS } from "@/lib/config"
import { fmt, formatNumber } from "@/lib/i18n"
import type { Gate, Language } from "@/lib/types"
import { cn } from "@/lib/utils"

export function GateList({
  gates,
  lang,
  labels,
}: {
  gates: Gate[]
  lang: Language
  labels: { open: string; closed: string; openBy: string; none: string }
}) {
  if (gates.length === 0) return <p className="text-muted-foreground">{labels.none}</p>
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {gates.map((gate) => (
        <li
          key={gate.id}
          className={cn(
            "flex items-center gap-3 rounded-xl border-2 p-3",
            gate.is_open ? "border-primary bg-primary/10" : "border-border bg-card",
          )}
        >
          {gate.is_open ? (
            <DoorOpen aria-hidden className="size-7 shrink-0 text-primary" />
          ) : (
            <DoorClosed aria-hidden className="size-7 shrink-0 text-muted-foreground" />
          )}
          <span className="min-w-0 break-words">
            <span className="block font-bold">{gate.label}</span>
            <span className={cn("block", gate.is_open ? "font-semibold text-primary" : "text-muted-foreground")}>
              {gate.is_open
                ? gate.opening_ft != null
                  ? fmt(labels.openBy, { value: `${formatNumber(gate.opening_ft, lang)} ${UNITS.opening}` })
                  : labels.open
                : labels.closed}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
