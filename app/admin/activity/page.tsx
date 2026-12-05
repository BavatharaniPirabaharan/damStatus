import Link from "next/link"
import { REASON_LABEL, STATUS_LABEL } from "@/components/admin/labels"
import { PageHeader } from "@/components/admin/page-header"
import { StatusBadge } from "@/components/status-badge"
import { requireProfile } from "@/lib/auth"
import { getActivity } from "@/lib/data/admin"
import { formatDateTime } from "@/lib/i18n"
import { cardClass } from "@/lib/ui"
import { cn } from "@/lib/utils"

export const metadata = { title: "Status log" }

export default async function ActivityPage() {
  const profile = await requireProfile()
  const events = await getActivity(profile)
  return (
    <>
      <PageHeader title="Status log" description="Every status change, newest first (last 100)." />
      {events.length === 0 ? (
        <p className={cardClass}>No status changes yet.</p>
      ) : (
        <div className={cn(cardClass, "overflow-x-auto p-0")}>
          <table className="w-full min-w-[760px] text-left">
            <thead className="border-b bg-muted">
              <tr>
                <th className="px-4 py-3">When</th>
                <th className="px-4 py-3">Tank</th>
                <th className="px-4 py-3">Change</th>
                <th className="px-4 py-3">Why</th>
                <th className="px-4 py-3">Emails sent</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id} className="border-b last:border-0">
                  <td className="px-4 py-3 whitespace-nowrap">{formatDateTime(e.created_at, "en")}</td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/dams/${e.dam_id}`} className="font-semibold text-primary hover:underline">
                      {e.dam_name}
                    </Link>
                    <span className="block text-sm text-muted-foreground">{e.district_name}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="flex flex-wrap items-center gap-1.5">
                      {e.from_status && <StatusBadge status={e.from_status} label={STATUS_LABEL[e.from_status]} size="sm" />}→
                      <StatusBadge status={e.to_status} label={STATUS_LABEL[e.to_status]} size="sm" />
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {REASON_LABEL[e.reason] ?? e.reason}
                    {e.changed_by_name && <span className="block text-sm text-muted-foreground">by {e.changed_by_name}</span>}
                  </td>
                  <td className="px-4 py-3">{e.emails_sent}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
