import Link from "next/link"
import { DamCard } from "@/components/public/dam-card"
import { SubscribeForm } from "@/components/public/subscribe-form"
import { StatusIcon, STATUS_STYLES } from "@/components/status-badge"
import { getDamsWithLatest, getDistricts } from "@/lib/data/public"
import { emailConfigured } from "@/lib/email"
import { STATUS_ORDER } from "@/lib/config"
import { districtName, fmt, formatDateTime } from "@/lib/i18n"
import { getI18n } from "@/lib/i18n/server"
import { shownStatus } from "@/lib/status"
import type { DamStatus, ShownStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export default async function HomePage({ searchParams }: { searchParams: Promise<{ district?: string }> }) {
  const { lang, dict } = await getI18n()
  const { district: districtFilter } = await searchParams
  const [districts, allDams] = await Promise.all([getDistricts(), getDamsWithLatest()])

  const counts = STATUS_ORDER.reduce(
    (acc, status) => ({ ...acc, [status]: allDams.filter((d) => shownStatus(d, d.latest) === status).length }),
    {} as Record<DamStatus, number>,
  )
  const known = counts.normal + counts.caution + counts.critical
  const overall: ShownStatus = known === 0 ? "unknown" : counts.critical > 0 ? "critical" : counts.caution > 0 ? "caution" : "normal"
  const lastUpdated = allDams
    .map((d) => d.latest?.recorded_at)
    .filter((v): v is string => Boolean(v))
    .sort()
    .at(-1)

  const activeDistrict = districts.find((d) => d.id === districtFilter)
  const shown = activeDistrict ? allDams.filter((d) => d.district_id === activeDistrict.id) : allDams
  const groups = districts
    .map((d) => ({ district: d, dams: shown.filter((dam) => dam.district_id === d.id) }))
    .filter((g) => g.dams.length > 0)

  const bannerText =
    overall === "critical"
      ? fmt(dict.bannerCritical, { count: counts.critical })
      : overall === "caution"
        ? fmt(dict.bannerCaution, { count: counts.caution })
        : overall === "unknown"
          ? dict.bannerNoReadings
          : known < allDams.length
            ? dict.bannerSomeNormal
            : dict.bannerAllNormal

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
      {allDams.length > 0 && (
        <section
          aria-live="polite"
          className={cn("rounded-2xl border-2 p-5 sm:p-6", STATUS_STYLES[overall].soft, STATUS_STYLES[overall].border)}
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
            <StatusIcon status={overall} className={cn("mt-0.5 size-9 shrink-0", STATUS_STYLES[overall].ink)} />
            <div className="min-w-0 space-y-1 break-words">
              <p className={cn("text-2xl font-bold", STATUS_STYLES[overall].ink)}>{bannerText}</p>
              {(overall === "caution" || overall === "critical") && <p className="text-lg">{dict.statusHelp[overall]}</p>}
              {lastUpdated && (
                <p className="text-muted-foreground">
                  {dict.lastUpdated}: {formatDateTime(lastUpdated, lang)}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {known > 0 && (
        <section aria-labelledby="summary-title">
          <h2 id="summary-title" className="sr-only">
            {dict.summaryTitle}
          </h2>
          <ul className="grid grid-cols-3 divide-x rounded-xl border bg-card shadow-sm sm:gap-4 sm:divide-x-0 sm:border-0 sm:bg-transparent sm:shadow-none">
            {STATUS_ORDER.map((status) => (
              <li key={status} className="px-0.5 py-4 text-center sm:rounded-xl sm:border sm:bg-card sm:p-5 sm:shadow-sm">
                <StatusIcon status={status} className={cn("mx-auto mb-1 size-7", STATUS_STYLES[status].ink)} />
                <p className="text-4xl font-bold">{counts[status]}</p>
                <p className={cn("break-words text-sm font-semibold sm:text-base", STATUS_STYLES[status].ink)}>
                  {dict.status[status]}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-label={dict.allDistricts} className="space-y-8">
        {districts.length > 1 && (
          <nav className="flex flex-wrap gap-2">
            <FilterChip href="/" active={!activeDistrict} label={dict.allDistricts} />
            {districts.map((d) => (
              <FilterChip
                key={d.id}
                href={`/?district=${d.id}`}
                active={activeDistrict?.id === d.id}
                label={districtName(dict, d.name)}
              />
            ))}
          </nav>
        )}

        {groups.length === 0 ? (
          <p className="rounded-xl border bg-card p-8 text-center text-lg text-muted-foreground">{dict.noDamsYet}</p>
        ) : (
          groups.map(({ district, dams }) => (
            <div key={district.id} className="space-y-4">
              <div className="flex items-baseline justify-between gap-3 border-b pb-2">
                <h2 className="text-2xl font-bold text-primary-deep">
                  {fmt(dict.districtHeading, { name: districtName(dict, district.name) })}
                </h2>
                <span className="text-muted-foreground">{fmt(dict.tankCount, { count: dams.length })}</span>
              </div>
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {dams.map((dam) => (
                  <li key={dam.id}>
                    <DamCard dam={dam} dict={dict} lang={lang} />
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>

      {emailConfigured() && (
        <SubscribeForm
          districts={districts.map((d) => ({ id: d.id, name: districtName(dict, d.name) }))}
          text={{
            title: dict.subscribeTitle,
            intro: dict.subscribeText,
            email: dict.subscribeEmail,
            districts: dict.subscribeDistricts,
            allHint: dict.subscribeAllHint,
            button: dict.subscribeButton,
            sending: dict.subscribeSending,
            sent: dict.subscribeSent,
            invalid: dict.subscribeInvalid,
            failed: dict.subscribeFailed,
          }}
        />
      )}
    </div>
  )
}

function FilterChip({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-full border-2 px-4 py-2 text-base font-semibold transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/60",
      )}
    >
      {label}
    </Link>
  )
}
