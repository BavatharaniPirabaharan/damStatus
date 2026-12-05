"use client"

import { useActionState } from "react"
import { setNewPassword, type FormState } from "@/app/actions/auth"
import { FormAlert, SubmitButton } from "@/components/form-bits"
import { hintClass, inputClass, labelClass } from "@/lib/ui"

export default function ResetPasswordPage() {
  const [state, action] = useActionState<FormState, FormData>(setNewPassword, {})
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold text-primary-deep">Choose a new password</h1>
      <form action={action} className="space-y-5">
        <FormAlert error={state.error} />
        <div>
          <label htmlFor="password" className={labelClass}>
            New password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={inputClass}
          />
          <p className={hintClass}>At least 8 characters.</p>
        </div>
        <div>
          <label htmlFor="confirm" className={labelClass}>
            Type it again
          </label>
          <input id="confirm" name="confirm" type="password" required autoComplete="new-password" className={inputClass} />
        </div>
        <SubmitButton size="lg" className="w-full" pendingText="Saving…">
          Save new password
        </SubmitButton>
      </form>
    </>
  )
}
