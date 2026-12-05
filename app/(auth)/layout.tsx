import type React from "react"
import Link from "next/link"
import { Droplets } from "lucide-react"

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-secondary">
      <header className="bg-primary-deep text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4">
          <Droplets aria-hidden className="size-7" />
          <Link href="/" className="text-xl font-bold">
            Northern Province Dam Status
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-start justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border bg-card p-7 shadow-sm">{children}</div>
      </main>
    </div>
  )
}
