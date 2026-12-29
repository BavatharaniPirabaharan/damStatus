import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { GateList } from "@/components/public/gate-list"
import { LevelChart } from "@/components/public/level-chart"
import { LevelGauge } from "@/components/public/level-gauge"
import { StatusBadge, StatusIcon, STATUS_STYLES } from "@/components/status-badge"
import { getPublicDam, isUuid } from "@/lib/data/public"
import { UNITS } from "@/lib/config"
import { districtName, fmt, formatDate, formatDateTime, formatNumber, formatRelative, formatShortDateTime } from "@/lib/i18n"
import { shownStatus } from "@/lib/status"
import { getI18n } from "@/lib/i18n/server"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  if (!isUuid(id)) return {}
  const detail = await getPublicDam(id)
  return detail ? { title: detail.dam.name } : {}
}

export default async function DamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!isUuid(id)) notFound()
  const detail = await getPublicDam(id)
  if (!detail) notFound()

  const { lang, dict } = await getI18n()
  const { dam, gates, latest, history, events } = detail
  const status = shownStatus(dam, latest)
  const s = STATUS_STYLES[status]
  const openGates = gates.filter((g) => g.is_open).length

  const facts = [
    { label: dict.waterLevel, value: latest?.water_level_ft, unit: UNITS.level },
    { label: dict.capacity, value: latest?.capacity_pct, unit: "%" },
    { label: dict.storage, value: latest?.storage_mcm, unit: UNITS.storage },
    { label: dict.inflow, value: latest?.inflow, unit: UNITS.flow },
    { label: dict.outflow, value: latest?.outflow, unit: UNITS.flow },
  ].filter((f) => f.value != null)

  const tankData = [
    { label: dict.fsl, value: dam.fsl_ft, unit: UNITS.level },
    { label: dict.hfl, value: dam.hfl_ft, unit: UNITS.level },
    { label: dict.btl, value: dam.btl_ft, unit: UNITS.level },
    { label: dict.capacityAtFsl, value: dam.capacity_at_fsl_mcm, unit: UNITS.storage },
  ].filter((f) => f.value != null)

  const levelReadings = history.filter((r) => r.water_level_ft != null)
  const oneLabelPerDay = new Set(levelReadings.map((r) => formatDate(r.recorded_at, lang))).size === levelReadings.length
  const chartData = levelReadings.map((r) => ({
    label: oneLabelPerDay ? formatDate(r.recorded_at, lang) : formatShortDateTime(r.recorded_at, lang),
    level: Number(r.water_level_ft),
  }))

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <Link href="/" className="inline-flex items-center gap-2 font-semibold text-primary hover:underline">
        <ArrowLeft aria-hidden className="size-5" />
        {dict.backToAll}
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-lg text-muted-foreground">
            {fmt(dict.districtHeading, { name: districtName(dict, dam.district_name) })}
          </p>
          <h1 className="text-4xl font-bold text-primary-deep">{dam.name}</h1>
        </div>
        <StatusBadge status={status} label={dict.status[status]} size="lg" className="self-start sm:self-auto" />
      </div>

      <section className={cn("rounded-2xl border-2 p-5", s.soft, s.border)}>
        <div className="flex items-start gap-3">
          <StatusIcon status={status} className={cn("mt-1 size-7 shrink-0", s.ink)} />
          <div className="min-w-0 space-y-2 break-words">
            <p className="text-lg">{dict.statusHelp[status]}</p>
            {dam.manual_status && dam.manual_status_note && (
              <p>
                <span className="font-semibold">{dict.engineerNote}:</span> {dam.manual_status_note}
              </p>
            )}
            {status !== "unknown" && (
              <p className="text-muted-foreground">
                {latest
                  ? `${dict.lastUpdated}: ${formatDateTime(latest.recorded_at, lang)} (${formatRelative(latest.recorded_at, lang)})`
                  : dict.noReadings}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {facts.length > 0 && (
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {facts.map((f) => (
                <div key={f.label} className="rounded-xl border bg-card p-4 shadow-sm">
                  <dt className="break-words text-muted-foreground">{f.label}</dt>
                  <dd className="text-2xl font-bold">
                    {formatNumber(f.value, lang)} <span className="text-lg font-semibold">{f.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          )}

          <section className="rounded-xl border bg-card p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h2 className="text-xl font-bold">{dict.gates}</h2>
              {gates.length > 0 && (
                <span className="font-semibold text-muted-foreground">
                  {fmt(dict.gatesOpen, { open: openGates, total: gates.length })}
                </span>
              )}
            </div>
            <GateList
              gates={gates}
              lang={lang}
              labels={{ open: dict.gateOpen, closed: dict.gateClosed, openBy: dict.openBy, none: dict.noGates }}
            />
          </section>

          {tankData.length > 0 && (
            <section className="rounded-xl border bg-card p-5 shadow-sm">
              <h2 className="mb-3 text-xl font-bold">{dict.tankLevels}</h2>
              <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                {tankData.map((f) => (
                  <div key={f.label} className="flex justify-between gap-3 border-b py-1.5">
                    <dt className="text-muted-foreground">{f.label}</dt>
                    <dd className="whitespace-nowrap font-semibold">
                      {formatNumber(f.value, lang)} {f.unit}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>

        <section className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">{dict.waterLevel}</h2>
          <LevelGauge
            level={latest?.water_level_ft ?? null}
            btl={dam.btl_ft}
            fsl={dam.fsl_ft}
            hfl={dam.hfl_ft}
            status={dam.status}
            lang={lang}
            labels={{ now: dict.currentLevel, fsl: "FSL", hfl: "HFL", btl: dict.btl }}
          />
          {latest?.water_level_ft == null && <p className="text-muted-foreground">{dict.noReadings}</p>}
        </section>
      </div>

      <section className="rounded-xl border bg-card p-5 shadow-sm">
        <h2 className="mb-4 text-xl font-bold">{dict.levelChartTitle}</h2>
        {chartData.length >= 2 ? (
          <LevelChart
            data={chartData}
            fsl={dam.fsl_ft}
            hfl={dam.hfl_ft}
            unit={UNITS.level}
            labels={{ level: dict.waterLevel, fsl: "FSL", hfl: "HFL" }}
          />
        ) : (
          <p className="text-muted-foreground">{dict.notEnoughData}</p>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">{dict.recentChanges}</h2>
          {events.length === 0 ? (
            <p className="text-muted-foreground">{dict.noChanges}</p>
          ) : (
            <ol className="space-y-3">
              {events.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 last:border-0">
                  <span className="flex flex-wrap items-center gap-2">
                    {e.from_status && (
                      <StatusBadge status={e.from_status} label={dict.status[e.from_status]} size="sm" />
                    )}
                    <span aria-hidden>→</span>
                    <StatusBadge status={e.to_status} label={dict.status[e.to_status]} size="sm" />
                  </span>
                  <time className="text-muted-foreground" dateTime={e.created_at}>
                    {formatDateTime(e.created_at, lang)}
                  </time>
                </li>
              ))}
            </ol>
          )}
        </section>

        {(dam.description || dam.image_url) && (
          <section className="space-y-4 rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="text-xl font-bold">{dict.aboutTank}</h2>
            {dam.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={dam.image_url} alt={dam.name} className="max-h-72 w-full rounded-lg border object-cover" />
            )}
            {dam.description && <p className="whitespace-pre-line">{dam.description}</p>}
          </section>
        )}
      </div>
    </div>
  )
}
