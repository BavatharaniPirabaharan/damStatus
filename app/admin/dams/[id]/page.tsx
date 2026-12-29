import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ExternalLink } from "lucide-react"
import { STATUS_LABEL } from "@/components/admin/labels"
import { DetailsTab } from "@/components/admin/dam-tabs/details-tab"
import { GatesTab } from "@/components/admin/dam-tabs/gates-tab"
import { ReadingsTab } from "@/components/admin/dam-tabs/readings-tab"
import { StatusTab } from "@/components/admin/dam-tabs/status-tab"
import { StatusBadge } from "@/components/status-badge"
import { canManageDistrict, isSuperAdmin, requireProfile } from "@/lib/auth"
import { getDamForAdmin, getManagedDistricts } from "@/lib/data/admin"
import { getDamName, isUuid } from "@/lib/data/public"
import { shownStatus } from "@/lib/status"
import { buttonClass } from "@/lib/ui"
import { cn } from "@/lib/utils"

const TABS = [
  { key: "status", label: "Status & rules" },
  { key: "readings", label: "Readings" },
  { key: "gates", label: "Gates" },
  { key: "details", label: "Details" },
] as const
type TabKey = (typeof TABS)[number]["key"]

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: (await getDamName(id)) ?? "Tank" }
}

export default async function AdminDamPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ tab?: string; page?: string }>
}) {
  const [{ id }, query, profile] = await Promise.all([params, searchParams, requireProfile()])
  if (!isUuid(id)) notFound()
  const page = Math.max(1, Number(query.page) || 1)
  const data = await getDamForAdmin(id, page)
  if (!data || !canManageDistrict(profile, data.dam.district_id)) notFound()

  const tab: TabKey = TABS.some((t) => t.key === query.tab) ? (query.tab as TabKey) : "status"
  const superAdmin = isSuperAdmin(profile)
  const { dam, gates } = data
  const latest = data.readings[0] && page === 1 ? data.readings[0] : null
  const status = shownStatus(dam, data.readings[0])

  return (
    <>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/admin/dams" className="font-semibold text-primary hover:underline">
            ← All tanks
          </Link>
          <h1 className="mt-1 text-3xl font-bold text-primary-deep">{dam.name}</h1>
          <p className="text-muted-foreground">{dam.district_name} district</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={status} label={STATUS_LABEL[status]} />
          <Link href={`/dams/${dam.id}`} target="_blank" className={buttonClass("secondary", "sm")}>
            Public page <ExternalLink aria-hidden className="size-4" />
          </Link>
        </div>
      </div>

      <nav aria-label="Tank sections" className="mb-6 flex flex-wrap gap-1 border-b">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`?tab=${t.key}`}
            aria-current={tab === t.key ? "page" : undefined}
            className={cn(
              "-mb-px rounded-t-lg border-x border-t px-4 py-2.5 font-semibold",
              tab === t.key ? "border-border bg-card text-primary-deep" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {tab === "status" && (
        <StatusTab
          dam={dam}
          rules={data.rules}
          latest={latest}
          status={status}
          gatesOpen={gates.length ? gates.filter((g) => g.is_open).length : null}
          events={data.events}
          manualSetBy={data.manualSetBy}
        />
      )}
      {tab === "readings" && (
        <ReadingsTab dam={dam} gates={gates} readings={data.readings} readingCount={data.readingCount} page={page} />
      )}
      {tab === "gates" && <GatesTab dam={dam} gates={gates} superAdmin={superAdmin} />}
      {tab === "details" && (
        <DetailsTab dam={dam} superAdmin={superAdmin} districts={superAdmin ? await getManagedDistricts(profile) : undefined} />
      )}
    </>
  )
}
