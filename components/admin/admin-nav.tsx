"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export function AdminNav({ links }: { links: { href: string; label: string }[] }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Staff menu" className="lg:w-56 lg:shrink-0">
      <ul className="flex flex-wrap gap-2 lg:sticky lg:top-6 lg:flex-col lg:gap-1">
        {links.map((link) => {
          const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href)
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block rounded-lg px-3.5 py-2 font-semibold transition-colors",
                  active ? "bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-secondary lg:bg-transparent",
                )}
              >
                {link.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
