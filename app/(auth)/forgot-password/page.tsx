"use client"

import { useActionState } from "react"
import Link from "next/link"
import { requestPasswordReset, type FormState } from "@/app/actions/auth"
import { FormAlert, SubmitButton } from "@/components/form-bits"
import { inputClass, labelClass } from "@/lib/ui"

export default function ForgotPasswordPage() {
  const [state, action] = useActionState<FormState, FormData>(requestPasswordReset, {})
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold text-primary-deep">Forgot your password?</h1>
      <p className="mb-6 text-muted-foreground">Enter your staff email and we will send you a link to choose a new one.</p>
      <form action={action} className="space-y-5">
        <FormAlert error={state.error} message={state.message} />
        {!state.message && (
          <>
            <div>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
            </div>
            <SubmitButton size="lg" className="w-full" pendingText="Sending…">
              Send reset link
            </SubmitButton>
          </>
        )}
        <p className="text-center">
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Back to login
          </Link>
        </p>
      </form>
    </>
  )
}
