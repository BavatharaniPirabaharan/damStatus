"use client"

import type React from "react"
import { useActionState, useEffect, useRef } from "react"
import { FormAlert } from "@/components/form-bits"

export type ActionState = { error?: string; message?: string }

export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = false,
  encType,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>
  children: React.ReactNode
  className?: string
  resetOnSuccess?: boolean
  encType?: "multipart/form-data"
}) {
  const [state, formAction] = useActionState(action, {})
  const ref = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (resetOnSuccess && state.message) ref.current?.reset()
  }, [state, resetOnSuccess])

  return (
    <form ref={ref} action={formAction} className={className} encType={encType}>
      {children}
      {(state.error || state.message) && (
        <div className="basis-full">
          <FormAlert error={state.error} message={state.message} />
        </div>
      )}
    </form>
  )
}
