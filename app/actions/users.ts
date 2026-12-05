"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireSuperAdmin } from "@/lib/auth"
import { FormError, handle, text } from "@/lib/form"
import type { ActionState } from "@/components/action-form"
import type { UserRole } from "@/lib/types"

const PASSWORD_MIN = 8
const BAN_FOREVER = "876000h"

function refresh() {
  revalidatePath("/", "layout")
}

function readRole(formData: FormData): UserRole {
  const role = text(formData, "role") ?? "admin"
  if (role !== "admin" && role !== "super_admin") throw new FormError("Choose a valid role.")
  return role
}

function readEmail(formData: FormData) {
  const parsed = z.string().trim().toLowerCase().email().safeParse(formData.get("email"))
  if (!parsed.success) throw new FormError("Enter a valid email address.")
  return parsed.data
}

function readPassword(formData: FormData) {
  const password = String(formData.get("password") ?? "")
  if (password.length < PASSWORD_MIN) throw new FormError(`The password needs at least ${PASSWORD_MIN} characters.`)
  return password
}

async function activeSuperAdminCount(excludingId?: string) {
  let query = createAdminClient()
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "super_admin")
    .eq("is_active", true)
  if (excludingId) query = query.neq("id", excludingId)
  const { count } = await query
  return count ?? 0
}

export async function createUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return handle(async () => {
    await requireSuperAdmin()
    const fullName = text(formData, "full_name", { required: "Enter the person's name.", max: 120 })!
    const email = readEmail(formData)
    const password = readPassword(formData)
    const role = readRole(formData)
    const districtId = text(formData, "district_id")
    if (role === "admin" && !districtId) throw new FormError("Choose the district this admin looks after.")

    const db = createAdminClient()
    const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true })
    if (error) throw new FormError(error.message.includes("already") ? "Someone already uses that email." : error.message)

    const { error: pErr } = await db.from("profiles").insert({
      id: data.user.id,
      full_name: fullName,
      email,
      role,
      district_id: role === "admin" ? districtId : null,
    })
    if (pErr) {
      await db.auth.admin.deleteUser(data.user.id)
      throw pErr
    }
    refresh()
    return { message: `${fullName} can now sign in with ${email}. Share the password with them privately.` }
  })
}

export async function updateUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return handle(async () => {
    const me = await requireSuperAdmin()
    const userId = text(formData, "user_id", { required: "Missing user." })!
    const fullName = text(formData, "full_name", { required: "Enter the person's name.", max: 120 })!
    const email = readEmail(formData)
    const role = readRole(formData)
    const isActive = formData.get("is_active") === "on"
    const districtId = text(formData, "district_id")
    if (role === "admin" && !districtId) throw new FormError("Choose the district this admin looks after.")

    if ((role !== "super_admin" || !isActive) && (await activeSuperAdminCount(userId)) === 0) {
      throw new FormError("There must always be at least one active super admin.")
    }
    if (userId === me.id && !isActive) throw new FormError("You cannot disable your own account.")

    const db = createAdminClient()
    const { data: current } = await db.from("profiles").select("email").eq("id", userId).single()
    const authUpdate: { email?: string; email_confirm?: boolean; ban_duration: string } = {
      ban_duration: isActive ? "none" : BAN_FOREVER,
    }
    if (current && current.email !== email) {
      authUpdate.email = email
      authUpdate.email_confirm = true
    }
    const { error: aErr } = await db.auth.admin.updateUserById(userId, authUpdate)
    if (aErr) throw new FormError(aErr.message)

    const { error } = await db
      .from("profiles")
      .update({ full_name: fullName, email, role, district_id: role === "admin" ? districtId : null, is_active: isActive })
      .eq("id", userId)
    if (error) throw error
    refresh()
    return { message: "Saved." }
  })
}

export async function setUserPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return handle(async () => {
    await requireSuperAdmin()
    const userId = text(formData, "user_id", { required: "Missing user." })!
    const password = readPassword(formData)
    const { error } = await createAdminClient().auth.admin.updateUserById(userId, { password })
    if (error) throw new FormError(error.message)
    return { message: "Password changed. Share it with them privately." }
  })
}

export async function deleteUser(formData: FormData) {
  const me = await requireSuperAdmin()
  const userId = String(formData.get("user_id") ?? "")
  if (userId === me.id) throw new Error("You cannot delete your own account.")
  const db = createAdminClient()
  const { data: target } = await db.from("profiles").select("role").eq("id", userId).maybeSingle()
  if (target?.role === "super_admin" && (await activeSuperAdminCount(userId)) === 0) {
    throw new Error("There must always be at least one active super admin.")
  }
  await db.auth.admin.deleteUser(userId)
  refresh()
}

export async function createDistrict(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return handle(async () => {
    await requireSuperAdmin()
    const name = text(formData, "name", { required: "Enter the district name.", max: 60 })!
    const db = createAdminClient()
    const { count } = await db.from("districts").select("id", { count: "exact", head: true })
    const { error } = await db.from("districts").insert({ name, sort_order: (count ?? 0) + 1 })
    if (error?.code === "23505") throw new FormError("That district already exists.")
    if (error) throw error
    refresh()
    return { message: `${name} added.` }
  })
}

export async function renameDistrict(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return handle(async () => {
    await requireSuperAdmin()
    const id = text(formData, "district_id", { required: "Missing district." })!
    const name = text(formData, "name", { required: "Enter the district name.", max: 60 })!
    const { error } = await createAdminClient().from("districts").update({ name }).eq("id", id)
    if (error?.code === "23505") throw new FormError("That district already exists.")
    if (error) throw error
    refresh()
    return { message: "Renamed." }
  })
}

export async function deleteDistrict(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return handle(async () => {
    await requireSuperAdmin()
    const id = text(formData, "district_id", { required: "Missing district." })!
    const db = createAdminClient()
    const { count } = await db.from("dams").select("id", { count: "exact", head: true }).eq("district_id", id)
    if (count) throw new FormError(`This district still has ${count} tank(s). Move or delete them first.`)
    const { error } = await db.from("districts").delete().eq("id", id)
    if (error) throw error
    refresh()
    return { message: "District deleted." }
  })
}

export async function deleteSubscriber(formData: FormData) {
  await requireSuperAdmin()
  await createAdminClient().from("subscribers").delete().eq("id", String(formData.get("subscriber_id") ?? ""))
  refresh()
}
