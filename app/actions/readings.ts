"use server"

import { revalidatePath } from "next/cache"
import { createAdminClient } from "@/lib/supabase/admin"
import { managedDistrictIds, requireDamAccess, requireProfile } from "@/lib/auth"
import { recomputeDamStatus } from "@/lib/dam-service"
import { FormError, handle, number, text } from "@/lib/form"
import { parseReadings, type ParsedReading } from "@/lib/excel"
import { saveReadings } from "@/lib/readings-service"
import { colomboLocalToIso } from "@/lib/time"
import { MAX_EXCEL_BYTES } from "@/lib/config"
import type { ActionState } from "@/components/action-form"
import type { Gate } from "@/lib/types"

export async function addReading(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return handle(async () => {
    const damId = text(formData, "dam_id", { required: "Missing tank." })!
    const { profile } = await requireDamAccess(damId)
    const recordedAt = colomboLocalToIso(text(formData, "recorded_at", { required: "Enter the date and time." })!)
    if (!recordedAt) throw new FormError("Enter a valid date and time.")
    if (new Date(recordedAt).getTime() > Date.now() + 60 * 60 * 1000) throw new FormError("The date cannot be in the future.")

    const reading = {
      dam_id: damId,
      recorded_at: recordedAt,
      water_level_ft: number(formData, "water_level_ft", "Water level"),
      storage_mcm: number(formData, "storage_mcm", "Storage", { min: 0 }),
      capacity_pct: number(formData, "capacity_pct", "Capacity", { min: 0, max: 200 }),
      inflow: number(formData, "inflow", "Inflow", { min: 0 }),
      outflow: number(formData, "outflow", "Outflow", { min: 0 }),
      open_gate_labels: formData.getAll("open_gates").map(String),
      note: text(formData, "note", { max: 500 }),
    }
    const measured = [reading.water_level_ft, reading.storage_mcm, reading.capacity_pct, reading.inflow, reading.outflow]
    if (measured.every((v) => v === null)) throw new FormError("Fill in at least one measurement.")

    await saveReadings([reading], "manual", profile.id)
    revalidatePath("/", "layout")
    return { message: "Reading saved." }
  })
}

export async function deleteReading(formData: FormData) {
  const readingId = String(formData.get("reading_id") ?? "")
  const db = createAdminClient()
  const { data: reading } = await db.from("readings").select("dam_id").eq("id", readingId).maybeSingle()
  if (!reading) return
  const { profile } = await requireDamAccess(reading.dam_id)
  await db.from("readings").delete().eq("id", readingId)
  await recomputeDamStatus(reading.dam_id, profile.id)
  revalidatePath("/", "layout")
}

export interface ImportState {
  stage: "idle" | "preview" | "done"
  error?: string
  fileName?: string
  rows?: ParsedReading[]
  errors?: { row: number; message: string }[]
  saved?: number
}

export async function processImport(_prev: ImportState, formData: FormData): Promise<ImportState> {
  const intent = formData.get("intent") === "import" ? "import" : "preview"
  const file = formData.get("file")
  if (!(file instanceof File) || file.size === 0) return { stage: "idle", error: "Choose an Excel file first." }
  if (file.size > MAX_EXCEL_BYTES) return { stage: "idle", error: "The file is too large. Keep it under 5 MB." }
  if (!/\.xlsx$/i.test(file.name)) return { stage: "idle", error: "Upload an Excel .xlsx file (File → Save As → Excel Workbook)." }

  try {
    const profile = await requireProfile()
    const db = createAdminClient()
    let damQuery = db.from("dams").select("id, name, gates(label)")
    const districts = managedDistrictIds(profile)
    if (districts) damQuery = damQuery.in("district_id", districts)
    const { data: dams, error } = await damQuery
    if (error) throw error

    const parsed = await parseReadings(
      await file.arrayBuffer(),
      (dams ?? []) as { id: string; name: string; gates: Pick<Gate, "label">[] }[],
    )
    if (intent === "preview" || parsed.rows.length === 0) {
      return { stage: "preview", fileName: file.name, rows: parsed.rows, errors: parsed.errors }
    }

    const { saved } = await saveReadings(parsed.rows, "excel", profile.id)
    revalidatePath("/", "layout")
    return { stage: "done", fileName: file.name, saved, errors: parsed.errors }
  } catch (error) {
    console.error(error)
    return { stage: "idle", error: error instanceof Error ? error.message : "The upload failed." }
  }
}
