import "server-only"
import { cookies } from "next/headers"
import { getDictionary, isLanguage, LANGUAGE_COOKIE } from "@/lib/i18n"
import type { Language } from "@/lib/types"

export async function getLanguage(): Promise<Language> {
  const value = (await cookies()).get(LANGUAGE_COOKIE)?.value
  return isLanguage(value) ? value : "en"
}

export async function getI18n() {
  const lang = await getLanguage()
  return { lang, dict: getDictionary(lang) }
}
