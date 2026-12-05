import { cn } from "@/lib/utils"

export const inputClass =
  "w-full rounded-lg border-2 border-input bg-card px-3.5 py-2.5 text-base focus:border-primary disabled:opacity-60"

export const labelClass = "mb-1.5 block font-semibold"

export const hintClass = "mt-1 text-sm text-muted-foreground"

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost"
type ButtonSize = "sm" | "md" | "lg"

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:pointer-events-none disabled:opacity-60",
    variant === "primary" && "bg-primary text-primary-foreground hover:bg-primary-deep",
    variant === "secondary" && "border-2 border-input bg-card text-foreground hover:border-primary hover:text-primary",
    variant === "danger" && "bg-critical text-white hover:opacity-90",
    variant === "ghost" && "text-primary hover:bg-secondary",
    size === "sm" && "px-3 py-1.5 text-sm",
    size === "md" && "px-4 py-2.5 text-base",
    size === "lg" && "px-6 py-3 text-lg",
    extra,
  )
}

export const cardClass = "rounded-xl border bg-card p-5 shadow-sm"
