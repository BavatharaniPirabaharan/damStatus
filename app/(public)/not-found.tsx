import Link from "next/link"
import { getI18n } from "@/lib/i18n/server"

export default async function NotFound() {
  const { dict } = await getI18n()
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="mb-2 text-3xl font-bold">{dict.notFoundTitle}</h1>
      <p className="mb-6 text-lg text-muted-foreground">{dict.notFoundText}</p>
      <Link href="/" className="font-semibold text-primary hover:underline">
        {dict.backHome}
      </Link>
    </div>
  )
}
