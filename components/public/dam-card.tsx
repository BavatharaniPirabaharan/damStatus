import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { StatusBadge, STATUS_STYLES } from "@/components/status-badge"
import { UNITS } from "@/lib/config"
import { fmt, formatNumber, formatRelative } from "@/lib/i18n"
import { shownStatus } from "@/lib/status"
import type { Dictionary } from "@/lib/i18n/en"
import type { DamWithLatest, Language } from "@/lib/types"
import { cn } from "@/lib/utils"

export function DamCard({ dam, dict, lang }: { dam: DamWithLatest; dict: Dictionary; lang: Language }) {
  const status = shownStatus(dam, dam.latest)
  const s = STATUS_STYLES[status]
  const latest = dam.latest
  const pct = latest?.capacity_pct
  const openGates = dam.gates.filter((g) => g.is_open).length

  return (
    <Link
      href={`/dams/${dam.id}`}
      className={cn(
        "group flex h-full flex-col gap-4 rounded-xl border border-l-8 bg-card p-5 shadow-sm transition-shadow hover:shadow-md",
        s.border,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <h3 className="text-xl font-bold leading-snug">{dam.name}</h3>
        <StatusBadge status={status} label={dict.status[status]} size="sm" />
      </div>

      {latest ? (
        <dl className="space-y-3">
          {pct != null && (
            <div>
              <div className="mb-1 flex items-baseline justify-between">
                <dt className="text-muted-foreground">{dict.capacity}</dt>
                <dd className="text-lg font-bold">{formatNumber(pct, lang, 1)}%</dd>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-muted" aria-hidden>
                <div className={cn("h-full rounded-full", s.bar)} style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
              </div>
            </div>
          )}
          {latest.water_level_ft != null && (
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">{dict.waterLevel}</dt>
              <dd className="text-right">
                <span className="text-lg font-bold">
                  {formatNumber(latest.water_level_ft, lang)} {UNITS.level}
                </span>
                {dam.fsl_ft != null && (
                  <span className="block text-sm text-muted-foreground">
                    {fmt(dict.ofFsl, { value: `${formatNumber(dam.fsl_ft, lang)} ${UNITS.level}` })}
                  </span>
                )}
              </dd>
            </div>
          )}
          {dam.gates.length > 0 && (
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">{dict.gates}</dt>
              <dd className={cn("font-semibold", openGates > 0 && "text-primary")}>
                {fmt(dict.gatesOpen, { open: openGates, total: dam.gates.length })}
              </dd>
            </div>
          )}
        </dl>
      ) : (
        <p className="text-muted-foreground">{dict.noReadings}</p>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t pt-3 text-base">
        <span className="text-muted-foreground">
          {latest ? fmt(dict.updated, { time: formatRelative(latest.recorded_at, lang) }) : ""}
        </span>
        <span className="ml-auto flex items-center gap-1 whitespace-nowrap font-semibold text-primary">
          {dict.viewDetails}
          <ChevronRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  )
}
