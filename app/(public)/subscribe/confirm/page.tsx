import { confirmSubscription } from "@/app/actions/public"
import { MessageCard } from "@/components/public/message-card"
import { findSubscriberByToken } from "@/lib/data/public"
import { getI18n } from "@/lib/i18n/server"

export const dynamic = "force-dynamic"

export default async function ConfirmPage({ searchParams }: { searchParams: Promise<{ token?: string; done?: string }> }) {
  const { dict } = await getI18n()
  const { token, done } = await searchParams
  const subscriber = await findSubscriberByToken(token)

  if (!subscriber) return <MessageCard title={dict.badLinkTitle} text={dict.badLinkText} homeLabel={dict.backHome} />
  if (subscriber.confirmed_at || done) {
    return <MessageCard title={dict.confirmedTitle} text={dict.confirmedText} homeLabel={dict.backHome} />
  }

  return (
    <MessageCard title={dict.emailConfirmHeading} text={subscriber.email} homeLabel={dict.backHome}>
      <form action={confirmSubscription}>
        <input type="hidden" name="token" value={token} />
        <button
          type="submit"
          className="rounded-lg bg-primary px-6 py-3 text-lg font-semibold text-primary-foreground hover:bg-primary-deep"
        >
          {dict.emailConfirmButton}
        </button>
      </form>
    </MessageCard>
  )
}
