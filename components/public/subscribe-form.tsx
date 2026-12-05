"use client"

import { useActionState } from "react"
import { BellRing, CheckCircle2 } from "lucide-react"
import { subscribe, type SubscribeState } from "@/app/actions/public"

interface SubscribeText {
  title: string
  intro: string
  email: string
  districts: string
  allHint: string
  button: string
  sending: string
  sent: string
  invalid: string
  failed: string
}

export function SubscribeForm({ districts, text }: { districts: { id: string; name: string }[]; text: SubscribeText }) {
  const [state, action, pending] = useActionState<SubscribeState, FormData>(subscribe, { status: "idle" })

  return (
    <section aria-labelledby="subscribe-title" className="rounded-2xl border bg-secondary p-5 sm:p-8">
      <div className="mb-5 flex items-start gap-3">
        <BellRing aria-hidden className="mt-1 size-7 shrink-0 text-primary" />
        <div>
          <h2 id="subscribe-title" className="text-2xl font-bold text-primary-deep">
            {text.title}
          </h2>
          <p className="text-lg">{text.intro}</p>
        </div>
      </div>

      {state.status === "sent" ? (
        <p role="status" className="flex items-start gap-2 rounded-xl bg-card p-4 text-lg font-semibold text-normal-ink">
          <CheckCircle2 aria-hidden className="mt-1 size-5 shrink-0" />
          {text.sent}
        </p>
      ) : (
        <form action={action} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="subscribe-email" className="block font-semibold">
              {text.email}
            </label>
            <input
              id="subscribe-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="w-full max-w-md rounded-lg border-2 border-input bg-card px-4 py-3 text-lg focus:border-primary"
            />
          </div>

          {districts.length > 1 && (
            <fieldset className="space-y-2">
              <legend className="font-semibold">{text.districts}</legend>
              <p className="text-muted-foreground">{text.allHint}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {districts.map((d) => (
                  <label
                    key={d.id}
                    className="flex cursor-pointer items-center gap-2 rounded-full border-2 bg-card px-4 py-2 has-[:checked]:border-primary has-[:checked]:bg-primary/10"
                  >
                    <input type="checkbox" name="districts" value={d.id} className="size-5 accent-primary" />
                    {d.name}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {(state.status === "invalid" || state.status === "failed") && (
            <p role="alert" className="font-semibold text-critical-ink">
              {state.status === "invalid" ? text.invalid : text.failed}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-primary px-6 py-3 text-lg font-semibold text-primary-foreground hover:bg-primary-deep disabled:opacity-60"
          >
            {pending ? text.sending : text.button}
          </button>
        </form>
      )}
    </section>
  )
}
