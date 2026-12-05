import Link from "next/link"
import { Download } from "lucide-react"
import { HistoryChart } from "@/components/admin/history-chart"
import { STATUS_LABEL } from "@/components/admin/labels"
import { PageHeader } from "@/components/admin/page-header"
import { StatusBadge } from "@/components/status-badge"
import { requireProfile } from "@/lib/auth"
import { getAnalytics, getManagedDams } from "@/lib/data/admin"
import { parseRange, RANGE_PRESETS, rangeSearch, type RangeQuery } from "@/lib/analytics-range"
import { UNITS } from "@/lib/config"
import { formatDateTime, formatNumber } from "@/lib/i18n"
import { colomboDateOnly } from "@/lib/time"
import { buttonClass, cardClass, inputClass, labelClass } from "@/lib/ui"
import type { DamStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

export const metadata = { title: "History & downloads" }

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<RangeQuery> }) {
  const profile = await requireProfile()
  const allDams = await getManagedDams(profile)
  const range = parseRange(await searchParams, allDams.map((d) => d.id))
  const data = await getAnalytics(profile, range)
  const query = rangeSearch(range, allDams.length)
  const today = colomboDateOnly(new Date())

  const series = data.dams
    .map((dam) => ({
      name: dam.name,
      points: data.readings
        .filter((r) => r.dam_id === dam.id && r.water_level_ft !== null)
        .map((r) => ({ t: new Date(r.recorded_at).getTime(), v: Number(r.water_level_ft) })),
    }))
    .filter((s) => s.points.length > 0)

  const n = (v: number | null, unit = "") => (v === null ? "–" : `${formatNumber(v, "en")}${unit}`)

  return (
    <>
      <PageHeader
        title="History & downloads"
        description="Look back at readings and download them as Excel."
        actions={
          <a href={`/admin/analytics/export?${query}`} className={buttonClass("primary")}>
            <Download aria-hidden className="size-4" /> Download Excel
          </a>
        }
      />

      <form method="get" className={cn(cardClass, "mb-6 space-y-5")}>
        <div className="flex flex-wrap gap-2">
          {RANGE_PRESETS.map((p) => {
            const from = colomboDateOnly(new Date(Date.now() - p.days * 86_400_000))
            const active = range.fromDate === from && range.toDate === today
            const params = new URLSearchParams({ from, to: today })
            if (range.damIds.length !== allDams.length) range.damIds.forEach((id) => params.append("dams", id))
            return (
              <Link
                key={p.days}
                href={`?${params}`}
                className={cn(
                  "rounded-full border-2 px-4 py-1.5 font-semibold",
                  active ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/60",
                )}
              >
                {p.label}
              </Link>
            )
          })}
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="from" className={labelClass}>
              From
            </label>
            <input id="from" name="from" type="date" defaultValue={range.fromDate} max={today} className={inputClass} />
          </div>
          <div>
            <label htmlFor="to" className={labelClass}>
              To
            </label>
            <input id="to" name="to" type="date" defaultValue={range.toDate} max={today} className={inputClass} />
          </div>
        </div>
        {allDams.length > 1 && (
          <fieldset>
            <legend className={labelClass}>Tanks (none ticked = all)</legend>
            <div className="flex flex-wrap gap-2">
              {allDams.map((d) => (
                <label
                  key={d.id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border-2 px-3 py-1.5 has-[:checked]:border-primary has-[:checked]:bg-primary/10"
                >
                  <input
                    type="checkbox"
                    name="dams"
                    value={d.id}
                    defaultChecked={range.damIds.length !== allDams.length && range.damIds.includes(d.id)}
                    className="size-5 accent-primary"
                  />
                  {d.name}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <button type="submit" className={buttonClass("secondary")}>
          Show
        </button>
      </form>

      {data.truncated && (
        <p className="mb-4 rounded-lg border border-caution bg-caution-soft p-3">
          This range has a lot of readings, so only the first 20,000 are shown. Choose a shorter range.
        </p>
      )}

      <section className={cn(cardClass, "mb-6")}>
        <h2 className="mb-4 text-xl font-bold">Water level</h2>
        {series.length === 0 ? (
          <p className="text-muted-foreground">No water level readings in this range.</p>
        ) : (
          <HistoryChart series={series} unit={UNITS.level} />
        )}
      </section>

      <section className={cn(cardClass, "overflow-x-auto p-0")}>
        <h2 className="p-5 pb-3 text-xl font-bold">Summary</h2>
        <table className="w-full min-w-[960px] text-left">
          <thead className="border-y bg-muted">
            <tr>
              <th className="px-4 py-2.5">Tank</th>
              <th className="px-4 py-2.5">Readings</th>
              <th className="px-4 py-2.5">Level low / avg / high</th>
              <th className="px-4 py-2.5">Highest capacity</th>
              <th className="px-4 py-2.5">Highest in / out</th>
              <th className="px-4 py-2.5">Readings by status</th>
              <th className="px-4 py-2.5">Last reading</th>
            </tr>
          </thead>
          <tbody>
            {data.summary.map((s) => (
              <tr key={s.dam_name} className="border-b last:border-0">
                <td className="px-4 py-2.5">
                  <span className="font-semibold">{s.dam_name}</span>
                  <span className="block text-sm text-muted-foreground">{s.district_name}</span>
                </td>
                <td className="px-4 py-2.5">{s.readings}</td>
                <td className="px-4 py-2.5">
                  {n(s.min_level)} / {n(s.avg_level)} / {n(s.max_level)} {UNITS.level}
                </td>
                <td className="px-4 py-2.5">{n(s.max_capacity, "%")}</td>
                <td className="px-4 py-2.5">
                  {n(s.max_inflow)} / {n(s.max_outflow)}
                </td>
                <td className="px-4 py-2.5">
                  <span className="flex flex-wrap gap-1.5">
                    {(["normal", "caution", "critical"] as DamStatus[])
                      .filter((st) => s[st] > 0)
                      .map((st) => (
                        <StatusBadge key={st} status={st} label={`${s[st]} ${STATUS_LABEL[st]}`} size="sm" />
                      ))}
                    {s.readings === 0 && "–"}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-muted-foreground">{s.last ? formatDateTime(s.last, "en") : "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  )
}
