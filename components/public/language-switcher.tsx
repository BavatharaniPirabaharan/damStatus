import { setLanguage } from "@/app/actions/public"
import { getDictionary, LANGUAGES } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { Language } from "@/lib/types"

export function LanguageSwitcher({ current, label }: { current: Language; label: string }) {
  return (
    <form action={setLanguage} aria-label={label} className="flex flex-wrap gap-1.5">
      {LANGUAGES.map((lang) => (
        <button
          key={lang}
          type="submit"
          name="lang"
          value={lang}
          lang={lang}
          aria-pressed={lang === current}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-base font-semibold transition-colors",
            lang === current
              ? "border-white bg-white text-primary-deep"
              : "border-white/50 text-white hover:bg-white/15",
          )}
        >
          {getDictionary(lang).langName}
        </button>
      ))}
    </form>
  )
}
