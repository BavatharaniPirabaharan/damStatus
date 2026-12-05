"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createAdminClient } from "@/lib/supabase/admin"
import { canManageDistrict, isSuperAdmin, requireDamAccess, requireProfile, requireSuperAdmin } from "@/lib/auth"
import { recomputeDamStatus } from "@/lib/dam-service"
import { FormError, handle, number, text } from "@/lib/form"
import { suggestedRules } from "@/lib/status"
import { MAX_IMAGE_BYTES, METRICS } from "@/lib/config"
import type { ActionState } from "@/components/action-form"
import type { DamStatus, RuleMetric, RuleOperator } from "@/lib/types"

const STATUSES: DamStatus[] = ["normal", "caution", "critical"]

function refresh() {
  revalidatePath("/", "layout")
}

function damFields(formData: FormData) {
  return {
    name: text(formData, "name", { required: "Enter the tank name.", max: 120 })!,
    description: text(formData, "description", { max: 4000 }),
    fsl_ft: number(formData, "fsl_ft", "FSL"),
    hfl_ft: number(formData, "hfl_ft", "HFL"),
    btl_ft: number(formData, "btl_ft", "Bed level"),
    capacity_at_fsl_mcm: number(formData, "capacity_at_fsl_mcm", "Capacity at FSL", { min: 0 }),
  }
}

async function uploadImage(damId: string, file: FormDataEntryValue | null) {
  if (!(file instanceof File) || file.size === 0) return null
  if (!file.type.startsWith("image/")) throw new FormError("The picture must be an image file.")
  if (file.size > MAX_IMAGE_BYTES) throw new FormError("The picture is too large. Use one under 5 MB.")
  const db = createAdminClient()
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "")
  const path = `${damId}/${Date.now()}.${ext}`
  const { error } = await db.storage.from("dam-images").upload(path, file, { contentType: file.type, upsert: false })
  if (error) throw new FormError(`Could not upload the picture: ${error.message}`)
  return db.storage.from("dam-images").getPublicUrl(path).data.publicUrl
}

function duplicateName(error: { code?: string } | null) {
  return error?.code === "23505"
}

export async function createDam(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let newId = ""
  const result = await handle<ActionState>(async () => {
    const profile = await requireProfile()
    const districtId = isSuperAdmin(profile) ? text(formData, "district_id", { required: "Choose a district." })! : profile.district_id
    if (!districtId || !canManageDistrict(profile, districtId)) throw new FormError("You cannot add tanks to that district.")
    const gateCount = number(formData, "gate_count", "Number of gates", { min: 0, max: 50 }) ?? 0

    const db = createAdminClient()
    const { data: dam, error } = await db
      .from("dams")
      .insert({ ...damFields(formData), district_id: districtId })
      .select("id")
      .single()
    if (duplicateName(error)) throw new FormError("A tank with this name already exists in that district.")
    if (error) throw error

    if (gateCount > 0) {
      const gates = Array.from({ length: gateCount }, (_, i) => ({ dam_id: dam.id, label: `Gate ${i + 1}`, sort_order: i + 1 }))
      const { error: gErr } = await db.from("gates").insert(gates)
      if (gErr) throw gErr
    }

    const imageUrl = await uploadImage(dam.id, formData.get("image"))
    if (imageUrl) await db.from("dams").update({ image_url: imageUrl }).eq("id", dam.id)
    newId = dam.id
    return {}
  })
  if (result.error) return result
  refresh()
  redirect(`/admin/dams/${newId}?tab=status`)
}

export async function updateDam(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return handle(async () => {
    const damId = text(formData, "dam_id", { required: "Missing tank." })!
    const { profile } = await requireDamAccess(damId)
    const updates: Record<string, unknown> = damFields(formData)

    if (isSuperAdmin(profile)) {
      const districtId = text(formData, "district_id")
      if (districtId) updates.district_id = districtId
    }
    if (formData.get("remove_image") === "on") updates.image_url = null
    const imageUrl = await uploadImage(damId, formData.get("image"))
    if (imageUrl) updates.image_url = imageUrl

    const { error } = await createAdminClient().from("dams").update(updates).eq("id", damId)
    if (duplicateName(error)) throw new FormError("A tank with this name already exists in that district.")
    if (error) throw error
    refresh()
    return { message: "Tank details saved." }
  })
}

export async function deleteDam(formData: FormData) {
  await requireSuperAdmin()
  const damId = String(formData.get("dam_id") ?? "")
  const { error } = await createAdminClient().from("dams").delete().eq("id", damId)
  if (error) throw error
  refresh()
  redirect("/admin/dams")
}

export async function setManualStatus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return handle(async () => {
    const damId = text(formData, "dam_id", { required: "Missing tank." })!
    const { profile } = await requireDamAccess(damId)
    const choice = text(formData, "manual_status", { required: "Choose a status." })!
    const manual = choice === "auto" ? null : (choice as DamStatus)
    if (manual && !STATUSES.includes(manual)) throw new FormError("Choose a valid status.")

    const { error } = await createAdminClient()
      .from("dams")
      .update({
        manual_status: manual,
        manual_status_note: manual ? text(formData, "note", { max: 500 }) : null,
        manual_status_set_at: manual ? new Date().toISOString() : null,
        manual_status_set_by: manual ? profile.id : null,
      })
      .eq("id", damId)
    if (error) throw error
    await recomputeDamStatus(damId, profile.id)
    refresh()
    return { message: manual ? "Status set by hand. It stays until you switch back to automatic." : "Status is automatic again." }
  })
}

export async function addRule(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return handle(async () => {
    const damId = text(formData, "dam_id", { required: "Missing tank." })!
    const { profile } = await requireDamAccess(damId)
    const status = text(formData, "status", { required: "Choose a status." }) as DamStatus
    const metric = text(formData, "metric", { required: "Choose what to check." }) as RuleMetric
    const operator = text(formData, "operator", { required: "Choose a condition." }) as RuleOperator
    const value = number(formData, "value", "Value")
    if (status !== "caution" && status !== "critical") throw new FormError("Rules can set Caution or Critical.")
    if (!METRICS.some((m) => m.value === metric)) throw new FormError("Choose what to check.")
    if (operator !== "gte" && operator !== "lt") throw new FormError("Choose a condition.")
    if (value === null) throw new FormError("Enter a value.")

    const { error } = await createAdminClient()
      .from("status_rules")
      .insert({ dam_id: damId, status, metric, operator, value, created_by: profile.id })
    if (error) throw error
    await recomputeDamStatus(damId, profile.id)
    refresh()
    return { message: "Rule added." }
  })
}

export async function deleteRule(formData: FormData) {
  const ruleId = String(formData.get("rule_id") ?? "")
  const db = createAdminClient()
  const { data: rule } = await db.from("status_rules").select("dam_id").eq("id", ruleId).maybeSingle()
  if (!rule) return
  const { profile } = await requireDamAccess(rule.dam_id)
  await db.from("status_rules").delete().eq("id", ruleId)
  await recomputeDamStatus(rule.dam_id, profile.id)
  refresh()
}

export async function addSuggestedRules(formData: FormData) {
  const damId = String(formData.get("dam_id") ?? "")
  const { profile, dam } = await requireDamAccess(damId)
  const rules = suggestedRules(dam).map((r) => ({ ...r, dam_id: damId, created_by: profile.id }))
  await createAdminClient().from("status_rules").insert(rules)
  await recomputeDamStatus(damId, profile.id)
  refresh()
}

export async function updateGates(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return handle(async () => {
    const damId = text(formData, "dam_id", { required: "Missing tank." })!
    const { profile } = await requireDamAccess(damId)
    const db = createAdminClient()
    const { data: gates, error } = await db.from("gates").select("*").eq("dam_id", damId)
    if (error) throw error
    const now = new Date().toISOString()
    for (const gate of gates ?? []) {
      const isOpen = formData.get(`open_${gate.id}`) === "on"
      const opening = isOpen ? number(formData, `opening_${gate.id}`, `${gate.label} opening`, { min: 0 }) : null
      const before = gate.opening_ft === null ? null : Number(gate.opening_ft)
      if (gate.is_open === isOpen && before === opening) continue
      const { error: uErr } = await db
        .from("gates")
        .update({ is_open: isOpen, opening_ft: opening, updated_at: now })
        .eq("id", gate.id)
      if (uErr) throw uErr
    }
    await recomputeDamStatus(damId, profile.id)
    refresh()
    return { message: "Gate positions saved." }
  })
}

export async function addGate(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return handle(async () => {
    await requireSuperAdmin()
    const damId = text(formData, "dam_id", { required: "Missing tank." })!
    const label = text(formData, "label", { required: "Enter a gate name.", max: 40 })!
    const db = createAdminClient()
    const { count } = await db.from("gates").select("id", { count: "exact", head: true }).eq("dam_id", damId)
    const { error } = await db.from("gates").insert({ dam_id: damId, label, sort_order: (count ?? 0) + 1 })
    if (duplicateName(error)) throw new FormError("This tank already has a gate with that name.")
    if (error) throw error
    refresh()
    return { message: `${label} added.` }
  })
}

export async function renameGate(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return handle(async () => {
    await requireSuperAdmin()
    const gateId = text(formData, "gate_id", { required: "Missing gate." })!
    const label = text(formData, "label", { required: "Enter a gate name.", max: 40 })!
    const { error } = await createAdminClient().from("gates").update({ label }).eq("id", gateId)
    if (duplicateName(error)) throw new FormError("This tank already has a gate with that name.")
    if (error) throw error
    refresh()
    return { message: "Gate renamed." }
  })
}

export async function deleteGate(formData: FormData) {
  await requireSuperAdmin()
  const gateId = String(formData.get("gate_id") ?? "")
  const db = createAdminClient()
  const { data: gate } = await db.from("gates").select("dam_id").eq("id", gateId).maybeSingle()
  if (!gate) return
  await db.from("gates").delete().eq("id", gateId)
  await recomputeDamStatus(gate.dam_id, null)
  refresh()
}
