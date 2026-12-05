import { en, type Dictionary } from "@/lib/i18n/en"
import { ta } from "@/lib/i18n/ta"
import { si } from "@/lib/i18n/si"
import type { Language } from "@/lib/types"

export const LANGUAGES: Language[] = ["en", "ta", "si"]
export const LANGUAGE_COOKIE = "lang"
export const TIME_ZONE = "Asia/Colombo"

const dictionaries: Record<Language, Dictionary> = { en, ta, si }

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && (LANGUAGES as string[]).includes(value)
}

export function getDictionary(lang: Language): Dictionary {
  return dictionaries[lang]
}

export function fmt(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key) => (key in values ? String(values[key]) : `{${key}}`))
}

export function districtName(dict: Dictionary, name: string) {
  return dict.districtNames[name] ?? name
}

const intlLocale: Record<Language, string> = { en: "en-LK", ta: "ta-LK", si: "si-LK" }

export function formatDateTime(value: string | Date, lang: Language) {
  return new Intl.DateTimeFormat(intlLocale[lang], {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: TIME_ZONE,
  }).format(new Date(value))
}

export function formatDate(value: string | Date, lang: Language) {
  return new Intl.DateTimeFormat(intlLocale[lang], { day: "numeric", month: "short", timeZone: TIME_ZONE }).format(
    new Date(value),
  )
}

export function formatShortDateTime(value: string | Date, lang: Language) {
  return new Intl.DateTimeFormat(intlLocale[lang], {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  }).format(new Date(value))
}

export function formatRelative(value: string | Date, lang: Language, now = Date.now()) {
  const seconds = Math.round((new Date(value).getTime() - now) / 1000)
  const rtf = new Intl.RelativeTimeFormat(intlLocale[lang], { numeric: "auto" })
  const abs = Math.abs(seconds)
  if (abs < 60) return rtf.format(seconds, "second")
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), "minute")
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), "hour")
  return rtf.format(Math.round(seconds / 86400), "day")
}

export function formatNumber(value: number | null | undefined, lang: Language, digits = 2) {
  if (value === null || value === undefined) return "–"
  return new Intl.NumberFormat(intlLocale[lang], { maximumFractionDigits: digits }).format(Number(value))
}
