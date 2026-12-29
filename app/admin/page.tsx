import type React from "react"
import Link from "next/link"
import { Clock, Hand, ListChecks, Plus, Upload } from "lucide-react"
import { DamTable } from "@/components/admin/dam-table"
import { STATUS_LABEL } from "@/components/admin/labels"
import { PageHeader } from "@/components/admin/page-header"
import { StatusIcon, STATUS_STYLES } from "@/components/status-badge"
import { requireProfile } from "@/lib/auth"
import { getManagedDams } from "@/lib/data/admin"
import { STATUS_ORDER } from "@/lib/config"
import { shownStatus } from "@/lib/status"
import { buttonClass, cardClass } from "@/lib/ui"
import { cn } from "@/lib/utils"

const STALE_HOURS = 24

export const metadata = { title: "Dashboard" }

export default async function AdminDashboard() {
  const profile = await requireProfile()
  const dams = await getManagedDams(profile)
  const now = Date.now()
  const stale = dams.filter((d) => !d.latest || now - new Date(d.latest.recorded_at).getTime() > STALE_HOURS * 3_600_000)
  const noRules = dams.filter((d) => d.rule_count === 0)
  const manual = dams.filter((d) => d.manual_status)

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Your tanks at a glance."
        actions={
          <>
            <Link href="/admin/upload" className={buttonClass("primary")}>
              <Upload aria-hidden className="size-4" /> Upload Excel
            </Link>
            <Link href="/admin/dams/new" className={buttonClass("secondary")}>
              <Plus aria-hidden className="size-4" /> Add tank
            </Link>
          </>
        }
      />

      <ul className="mb-6 grid grid-cols-3 gap-3">
        {STATUS_ORDER.map((status) => (
          <li key={status} className={cn(cardClass, "text-center")}>
            <StatusIcon status={status} className={cn("mx-auto size-6", STATUS_STYLES[status].ink)} />
            <p className="text-3xl font-bold">{dams.filter((d) => shownStatus(d, d.latest) === status).length}</p>
            <p className={cn("font-semibold", STATUS_STYLES[status].ink)}>{STATUS_LABEL[status]}</p>
          </li>
        ))}
      </ul>

      {(stale.length > 0 || noRules.length > 0 || manual.length > 0) && (
        <section className={cn(cardClass, "mb-6 space-y-3")}>
          <h2 className="text-xl font-bold">Needs attention</h2>
          {stale.length > 0 && (
            <Notice icon={<Clock aria-hidden className="size-5" />} title={`No reading in the last ${STALE_HOURS} hours`} dams={stale} />
          )}
          {noRules.length > 0 && (
            <Notice
              icon={<ListChecks aria-hidden className="size-5" />}
              title="No automatic rules yet — the status only changes if you set it by hand"
              dams={noRules}
            />
          )}
          {manual.length > 0 && (
            <Notice icon={<Hand aria-hidden className="size-5" />} title="Status set by hand (rules are paused)" dams={manual} />
          )}
        </section>
      )}

      {dams.length === 0 ? (
        <div className={cn(cardClass, "text-center")}>
          <p className="mb-4 text-lg">No tanks yet.</p>
          <Link href="/admin/dams/new" className={buttonClass("primary")}>
            Add the first tank
          </Link>
        </div>
      ) : (
        <DamTable dams={dams} />
      )}
    </>
  )
}

function Notice({ icon, title, dams }: { icon: React.ReactNode; title: string; dams: { id: string; name: string }[] }) {
  return (
    <div className="rounded-lg border border-caution bg-caution-soft p-3">
      <p className="mb-1 flex items-center gap-2 font-semibold text-caution-ink">
        {icon}
        {title}
      </p>
      <p className="flex flex-wrap gap-x-3 gap-y-1">
        {dams.map((d) => (
          <Link key={d.id} href={`/admin/dams/${d.id}`} className="text-primary underline-offset-2 hover:underline">
            {d.name}
          </Link>
        ))}
      </p>
    </div>
  )
}
