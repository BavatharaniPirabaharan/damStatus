import "server-only"
import { createAdminClient } from "@/lib/supabase/admin"
import { recomputeDamStatus } from "@/lib/dam-service"
import { capacityPercent, computeStatus } from "@/lib/status"
import type { Dam, Gate, StatusRule } from "@/lib/types"

export interface ReadingInput {
  dam_id: string
  recorded_at: string
  water_level_ft: number | null
  storage_mcm: number | null
  capacity_pct: number | null
  inflow: number | null
  outflow: number | null
  open_gate_labels: string[]
  note: string | null
}

export async function saveReadings(rows: ReadingInput[], source: "manual" | "excel", enteredBy: string) {
  if (rows.length === 0) return { saved: 0 }
  const db = createAdminClient()
  const damIds = [...new Set(rows.map((r) => r.dam_id))]

  const [{ data: dams, error: dErr }, { data: rules, error: rErr }, { data: gates, error: gErr }] = await Promise.all([
    db.from("dams").select("*").in("id", damIds),
    db.from("status_rules").select("*").in("dam_id", damIds),
    db.from("gates").select("*").in("dam_id", damIds),
  ])
  if (dErr) throw dErr
  if (rErr) throw rErr
  if (gErr) throw gErr

  const records = rows.map((row) => {
    const dam = (dams as Dam[]).find((d) => d.id === row.dam_id)!
    const capacity = row.capacity_pct ?? capacityPercent(row.storage_mcm, dam.capacity_at_fsl_mcm)
    const values = {
      water_level_ft: row.water_level_ft,
      storage_mcm: row.storage_mcm,
      capacity_pct: capacity,
      inflow: row.inflow,
      outflow: row.outflow,
      gates_open: row.open_gate_labels.length,
    }
    const damRules = (rules as StatusRule[]).filter((r) => r.dam_id === dam.id)
    return {
      ...values,
      dam_id: row.dam_id,
      recorded_at: row.recorded_at,
      open_gate_labels: row.open_gate_labels,
      note: row.note,
      status: computeStatus(dam, damRules, values).status,
      source,
      entered_by: enteredBy,
    }
  })

  const { error } = await db.from("readings").upsert(records, { onConflict: "dam_id,recorded_at" })
  if (error) throw error

  for (const damId of damIds) {
    const savedTimes = records.filter((r) => r.dam_id === damId).map((r) => new Date(r.recorded_at).getTime())
    await syncGatesFromLatest(damId, (gates as Gate[]).filter((g) => g.dam_id === damId), savedTimes)
    await recomputeDamStatus(damId, enteredBy)
  }
  return { saved: records.length }
}

async function syncGatesFromLatest(damId: string, gates: Gate[], savedTimes: number[]) {
  if (gates.length === 0) return
  const db = createAdminClient()
  const { data: latest } = await db
    .from("latest_readings")
    .select("recorded_at, open_gate_labels")
    .eq("dam_id", damId)
    .maybeSingle()
  if (!latest || !savedTimes.includes(new Date(latest.recorded_at).getTime())) return
  const open = new Set((latest.open_gate_labels as string[]).map((l) => l.toLowerCase()))
  const now = new Date().toISOString()
  for (const gate of gates) {
    const isOpen = open.has(gate.label.toLowerCase())
    if (isOpen !== gate.is_open) {
      await db
        .from("gates")
        .update({ is_open: isOpen, opening_ft: isOpen ? gate.opening_ft : null, updated_at: now })
        .eq("id", gate.id)
    }
  }
}
