import { UNITS } from "@/lib/config"
import { formatNumber } from "@/lib/i18n"
import type { DamStatus, Language } from "@/lib/types"
import { STATUS_STYLES } from "@/components/status-badge"
import { cn } from "@/lib/utils"

interface LevelGaugeProps {
  level: number | null
  btl: number | null
  fsl: number | null
  hfl: number | null
  status: DamStatus
  lang: Language
  labels: { now: string; fsl: string; hfl: string; btl: string }
}

export function LevelGauge({ level, btl, fsl, hfl, status, lang, labels }: LevelGaugeProps) {
  const marks = [fsl, hfl, level].filter((v): v is number => v != null)
  if (level == null || marks.length < 2) return null

  const bottom = btl ?? Math.min(...marks) - (Math.max(...marks) - Math.min(...marks)) * 0.6
  const top = Math.max(...marks) + (Math.max(...marks) - bottom) * 0.08
  const pos = (v: number) => Math.min(100, Math.max(0, ((v - bottom) / (top - bottom)) * 100))
  const unit = UNITS.level

  const lines = [
    hfl != null && { key: "hfl", value: hfl, label: labels.hfl, border: "border-critical", text: "text-critical-ink" },
    fsl != null && { key: "fsl", value: fsl, label: labels.fsl, border: "border-primary-deep", text: "text-primary-deep" },
  ].filter(Boolean) as { key: string; value: number; label: string; border: string; text: string }[]

  return (
    <div className="flex gap-4" role="img" aria-label={`${labels.now}: ${formatNumber(level, lang)} ${unit}`}>
      <div className="relative h-72 w-28 shrink-0 overflow-hidden rounded-b-2xl border-4 border-t-0 border-foreground/70 bg-muted">
        <div
          className={cn("absolute inset-x-0 bottom-0 opacity-80", STATUS_STYLES[status].bar)}
          style={{ height: `${pos(level)}%` }}
        />
        {lines.map((l) => (
          <div
            key={l.key}
            className={cn("absolute inset-x-0 border-t-2 border-dashed", l.border)}
            style={{ bottom: `${pos(l.value)}%` }}
          />
        ))}
      </div>
      <div className="relative h-72 flex-1 text-base">
        {lines.map((l) => (
          <span
            key={l.key}
            className={cn("absolute left-0 -translate-y-1/2 leading-tight font-semibold", l.text)}
            style={{ top: `${100 - pos(l.value)}%` }}
          >
            {l.label}: {formatNumber(l.value, lang)} {unit}
          </span>
        ))}
        <span
          className="absolute left-0 -translate-y-1/2 rounded-md bg-foreground px-2 py-0.5 font-bold text-background"
          style={{ top: `${100 - pos(level)}%` }}
        >
          {labels.now}: {formatNumber(level, lang)} {unit}
        </span>
        {btl != null && (
          <span className="absolute bottom-0 left-0 text-muted-foreground">
            {labels.btl}: {formatNumber(btl, lang)} {unit}
          </span>
        )}
      </div>
    </div>
  )
}
