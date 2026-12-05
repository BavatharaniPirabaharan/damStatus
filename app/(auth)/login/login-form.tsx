"use client"

import { useActionState } from "react"
import Link from "next/link"
import { signIn, type FormState } from "@/app/actions/auth"
import { FormAlert, SubmitButton } from "@/components/form-bits"
import { inputClass, labelClass } from "@/lib/ui"

export function LoginForm() {
  const [state, action] = useActionState<FormState, FormData>(signIn, {})
  return (
    <form action={action} className="space-y-5">
      <FormAlert error={state.error} />
      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={inputClass}
        />
      </div>
      <SubmitButton size="lg" className="w-full" pendingText="Signing in…">
        Sign in
      </SubmitButton>
      <p className="text-center">
        <Link href="/forgot-password" className="font-semibold text-primary hover:underline">
          Forgot your password?
        </Link>
      </p>
    </form>
  )
}
