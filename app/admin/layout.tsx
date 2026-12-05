import type React from "react"
import Link from "next/link"
import { Droplets, LogOut } from "lucide-react"
import { signOut } from "@/app/actions/auth"
import { AdminNav } from "@/components/admin/admin-nav"
import { SetupNotice } from "@/components/setup-notice"
import { requireProfile, isSuperAdmin } from "@/lib/auth"
import { env } from "@/lib/env"
import { createAdminClient } from "@/lib/supabase/admin"
import { buttonClass } from "@/lib/ui"

export const dynamic = "force-dynamic"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!env.isConfigured()) return <SetupNotice />
  const profile = await requireProfile()
  const superAdmin = isSuperAdmin(profile)
  let districtName: string | null = null
  if (profile.district_id) {
    const { data } = await createAdminClient().from("districts").select("name").eq("id", profile.district_id).maybeSingle()
    districtName = data?.name ?? null
  }

  const links = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/dams", label: "Tanks" },
    { href: "/admin/upload", label: "Upload Excel" },
    { href: "/admin/analytics", label: "History & downloads" },
    { href: "/admin/activity", label: "Status log" },
    ...(superAdmin
      ? [
          { href: "/admin/users", label: "Admins" },
          { href: "/admin/districts", label: "Districts" },
          { href: "/admin/subscribers", label: "Subscribers" },
        ]
      : []),
    { href: "/admin/account", label: "My account" },
  ]

  return (
    <div data-area="staff" className="flex min-h-screen flex-col">
      <header className="bg-primary-deep text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/admin" className="flex items-center gap-2.5">
            <Droplets aria-hidden className="size-7" />
            <span>
              <span className="block text-lg font-bold leading-tight">Dam Status · Staff</span>
              <span className="block text-sm text-white/80">
                {superAdmin ? "Super admin · all districts" : `${districtName ?? "No district"} district admin`}
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-right text-sm sm:block">
              <span className="block font-semibold">{profile.full_name}</span>
              <span className="block text-white/80">{profile.email}</span>
            </span>
            <Link href="/" className={buttonClass("ghost", "sm", "text-white hover:bg-white/15")}>
              Public site
            </Link>
            <form action={signOut}>
              <button type="submit" className={buttonClass("secondary", "sm", "border-white/60 bg-transparent text-white hover:border-white hover:text-white")}>
                <LogOut aria-hidden className="size-4" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 lg:flex-row">
        <AdminNav links={links} />
        <main className="min-w-0 flex-1">
          {!superAdmin && !profile.district_id ? (
            <p className="rounded-xl border-2 border-caution bg-caution-soft p-5 text-lg">
              Your account has no district yet. Ask the super admin to assign one.
            </p>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  )
}
