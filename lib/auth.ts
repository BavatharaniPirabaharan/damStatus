import "server-only"
import { cache } from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import type { Dam, Profile } from "@/lib/types"

export const getSessionProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await createAdminClient().from("profiles").select("*").eq("id", user.id).maybeSingle()
  if (!data || !data.is_active) return null
  return data as Profile
})

export async function requireProfile() {
  const profile = await getSessionProfile()
  if (!profile) redirect("/login")
  return profile
}

export async function requireSuperAdmin() {
  const profile = await requireProfile()
  if (profile.role !== "super_admin") redirect("/admin")
  return profile
}

export function isSuperAdmin(profile: Pick<Profile, "role">) {
  return profile.role === "super_admin"
}

export function canManageDistrict(profile: Profile, districtId: string) {
  return isSuperAdmin(profile) || profile.district_id === districtId
}

export function managedDistrictIds(profile: Profile): string[] | undefined {
  if (isSuperAdmin(profile)) return undefined
  return profile.district_id ? [profile.district_id] : []
}

export async function requireDamAccess(damId: string) {
  const profile = await requireProfile()
  const { data: dam } = await createAdminClient().from("dams").select("*").eq("id", damId).maybeSingle()
  if (!dam || !canManageDistrict(profile, dam.district_id)) {
    throw new Error("You do not have access to this dam.")
  }
  return { profile, dam: dam as Dam }
}
