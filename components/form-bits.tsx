"use client"

import type React from "react"
import { useFormStatus } from "react-dom"
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react"
import { buttonClass } from "@/lib/ui"

export function SubmitButton({
  children,
  pendingText,
  variant = "primary",
  size = "md",
  className,
  disabled,
  ...rest
}: {
  children: React.ReactNode
  pendingText?: string
  variant?: "primary" | "secondary" | "danger" | "ghost"
  size?: "sm" | "md" | "lg"
  className?: string
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" {...rest} disabled={pending || disabled} className={buttonClass(variant, size, className)}>
      {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
      {pending && pendingText ? pendingText : children}
    </button>
  )
}

export function FormAlert({ error, message }: { error?: string; message?: string }) {
  if (error) {
    return (
      <p role="alert" className="flex items-start gap-2 rounded-lg border border-critical bg-critical-soft p-3 text-critical-ink">
        <AlertCircle aria-hidden className="mt-0.5 size-5 shrink-0" />
        {error}
      </p>
    )
  }
  if (message) {
    return (
      <p role="status" className="flex items-start gap-2 rounded-lg border border-normal bg-normal-soft p-3 text-normal-ink">
        <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0" />
        {message}
      </p>
    )
  }
  return null
}

export function ConfirmSubmit({
  children,
  message,
  variant = "danger",
  size = "sm",
  disabled,
  title,
}: {
  children: React.ReactNode
  message: string
  variant?: "primary" | "secondary" | "danger" | "ghost"
  size?: "sm" | "md" | "lg"
  disabled?: boolean
  title?: string
}) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      title={title}
      className={buttonClass(variant, size)}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault()
      }}
    >
      {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
      {children}
    </button>
  )
}
