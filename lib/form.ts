export class FormError extends Error {}

export function text(formData: FormData, key: string, opts: { required?: string; max?: number } = {}): string | null {
  const raw = formData.get(key)
  const value = typeof raw === "string" ? raw.trim() : ""
  if (!value) {
    if (opts.required) throw new FormError(opts.required)
    return null
  }
  if (opts.max && value.length > opts.max) throw new FormError(`Keep it under ${opts.max} characters.`)
  return value
}

export function number(formData: FormData, key: string, label: string, opts: { min?: number; max?: number } = {}) {
  const raw = formData.get(key)
  const value = typeof raw === "string" ? raw.trim() : ""
  if (!value) return null
  const n = Number(value)
  if (!Number.isFinite(n)) throw new FormError(`${label} must be a number.`)
  if (opts.min !== undefined && n < opts.min) throw new FormError(`${label} cannot be less than ${opts.min}.`)
  if (opts.max !== undefined && n > opts.max) throw new FormError(`${label} cannot be more than ${opts.max}.`)
  return n
}

export async function handle<T extends { error?: string; message?: string }>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch (error) {
    if (error instanceof FormError) return { error: error.message } as T
    if (isRedirect(error)) throw error
    console.error(error)
    const message = error instanceof Error ? error.message : "Something went wrong."
    return { error: message } as T
  }
}

function isRedirect(error: unknown) {
  return typeof error === "object" && error !== null && "digest" in error && String((error as { digest: unknown }).digest).startsWith("NEXT_")
}
