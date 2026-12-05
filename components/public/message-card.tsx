import type React from "react"
import Link from "next/link"

export function MessageCard({
  title,
  text,
  homeLabel,
  children,
}: {
  title: string
  text: string
  homeLabel: string
  children?: React.ReactNode
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="space-y-4 rounded-2xl border bg-card p-8 text-center shadow-sm">
        <h1 className="text-3xl font-bold text-primary-deep">{title}</h1>
        <p className="text-lg">{text}</p>
        {children}
        <Link href="/" className="inline-block font-semibold text-primary hover:underline">
          {homeLabel}
        </Link>
      </div>
    </div>
  )
}
