import type React from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { Droplets } from "lucide-react"
import { LanguageSwitcher } from "@/components/public/language-switcher"
import { SetupNotice } from "@/components/setup-notice"
import { StatusBadge } from "@/components/status-badge"
import { STATUS_ORDER } from "@/lib/config"
import { env } from "@/lib/env"
import { getI18n } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getI18n()
  return { title: { absolute: dict.siteTitle, template: `%s · ${dict.siteTitle}` } }
}

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const { lang, dict } = await getI18n()

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
      >
        {dict.skipToContent}
      </a>

      <header className="bg-primary-deep text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white/15">
              <Droplets aria-hidden className="size-7" />
            </span>
            <span>
              <span className="block text-2xl font-bold leading-tight">{dict.siteTitle}</span>
              <span className="hidden text-base text-white/80 sm:block">{dict.siteSubtitle}</span>
            </span>
          </Link>
          <LanguageSwitcher current={lang} label={dict.language} />
        </div>
      </header>

      <main id="main" className="flex-1">
        {env.isConfigured() ? children : <SetupNotice />}
      </main>

      <footer className="mt-12 border-t bg-card">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="mb-3 text-lg font-bold">{dict.legendTitle}</h2>
            <ul className="space-y-3">
              {STATUS_ORDER.map((status) => (
                <li key={status} className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
                  <StatusBadge status={status} label={dict.status[status]} size="sm" className="self-start" />
                  <span className="text-muted-foreground">{dict.statusHelp[status]}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4">
            <p className="text-muted-foreground">{dict.footerAbout}</p>
            <Link href="/login" className="inline-block font-semibold text-primary underline-offset-4 hover:underline">
              {dict.staffLogin}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
