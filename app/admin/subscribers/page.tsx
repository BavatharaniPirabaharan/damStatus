import { deleteSubscriber } from "@/app/actions/users"
import { PageHeader } from "@/components/admin/page-header"
import { ConfirmSubmit } from "@/components/form-bits"
import { requireSuperAdmin } from "@/lib/auth"
import { getDistricts } from "@/lib/data/public"
import { getSubscribers } from "@/lib/data/admin"
import { emailConfigured } from "@/lib/email"
import { getDictionary, formatDate } from "@/lib/i18n"
import { cardClass } from "@/lib/ui"
import { cn } from "@/lib/utils"

export const metadata = { title: "Subscribers" }

export default async function SubscribersPage() {
  await requireSuperAdmin()
  const [subscribers, districts] = await Promise.all([getSubscribers(), getDistricts()])
  const confirmed = subscribers.filter((s) => s.confirmed_at).length
  const nameOf = (id: string) => districts.find((d) => d.id === id)?.name ?? "?"

  return (
    <>
      <PageHeader
        title="Alert subscribers"
        description={`${confirmed} confirmed, ${subscribers.length - confirmed} waiting for them to click the confirmation email.`}
      />
      {!emailConfigured() && (
        <p className="mb-6 rounded-xl border-2 border-caution bg-caution-soft p-4">
          Email sending is not set up yet, so no alerts or confirmation emails go out, and the subscribe box is hidden
          from the public site. Add SMTP_USER and SMTP_PASS to the server&apos;s environment.
        </p>
      )}
      {subscribers.length === 0 ? (
        <p className={cardClass}>Nobody has subscribed yet.</p>
      ) : (
        <div className={cn(cardClass, "overflow-x-auto p-0")}>
          <table className="w-full min-w-[720px] text-left">
            <thead className="border-b bg-muted">
              <tr>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Districts</th>
                <th className="px-4 py-3">Language</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((s) => (
                <tr key={s.id} className="border-b last:border-0">
                  <td className="px-4 py-3">{s.email}</td>
                  <td className="px-4 py-3">{s.district_ids.length ? s.district_ids.map(nameOf).join(", ") : "All"}</td>
                  <td className="px-4 py-3">{getDictionary(s.language).langName}</td>
                  <td className="px-4 py-3">
                    {s.confirmed_at ? `Confirmed ${formatDate(s.confirmed_at, "en")}` : <span className="text-caution-ink">Not confirmed</span>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <form action={deleteSubscriber}>
                      <input type="hidden" name="subscriber_id" value={s.id} />
                      <ConfirmSubmit message={`Remove ${s.email}?`} variant="secondary">
                        Remove
                      </ConfirmSubmit>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
