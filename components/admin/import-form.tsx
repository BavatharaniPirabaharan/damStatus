"use client"

import { startTransition, useActionState, useState } from "react"
import Link from "next/link"
import { FileSpreadsheet, Loader2 } from "lucide-react"
import { processImport, type ImportState } from "@/app/actions/readings"
import { FormAlert } from "@/components/form-bits"
import { buttonClass, cardClass, inputClass, labelClass } from "@/lib/ui"
import { cn } from "@/lib/utils"

const PREVIEW_ROWS = 100
const fmtTime = new Intl.DateTimeFormat("en-LK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" })

export function ImportForm() {
  const [file, setFile] = useState<File | null>(null)
  const [state, dispatch, pending] = useActionState<ImportState, FormData>(processImport, { stage: "idle" })

  const run = (intent: "preview" | "import") => {
    if (!file) return
    const data = new FormData()
    data.set("file", file)
    data.set("intent", intent)
    startTransition(() => dispatch(data))
  }

  const rows = state.rows ?? []
  const errors = state.errors ?? []
  const num = (v: number | null) => (v === null ? "–" : v)

  return (
    <div className="space-y-6">
      <section className={cardClass}>
        <label htmlFor="excel" className={labelClass}>
          Excel file (.xlsx)
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <input
            id="excel"
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className={cn(inputClass, "max-w-md")}
          />
          <button type="button" disabled={!file || pending} onClick={() => run("preview")} className={buttonClass("primary")}>
            {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <FileSpreadsheet aria-hidden className="size-4" />}
            Check file
          </button>
        </div>
        {state.error && (
          <div className="mt-4">
            <FormAlert error={state.error} />
          </div>
        )}
      </section>

      {state.stage === "done" && (
        <FormAlert
          message={`Saved ${state.saved} reading(s) from ${state.fileName}.${errors.length ? ` ${errors.length} row(s) with problems were skipped.` : ""} Statuses have been updated.`}
        />
      )}

      {state.stage === "preview" && (
        <section className={cn(cardClass, "space-y-4")}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Check: {state.fileName}</h2>
            <p className="text-lg">
              <strong className="text-normal-ink">{rows.length} ready</strong>
              {errors.length > 0 && (
                <>
                  {" · "}
                  <strong className="text-critical-ink">{errors.length} with problems</strong>
                </>
              )}
            </p>
          </div>

          {errors.length > 0 && (
            <div className="rounded-lg border border-critical bg-critical-soft p-4">
              <p className="mb-2 font-semibold text-critical-ink">
                Fix these rows in Excel and check again, or upload only the rows that are ready.
              </p>
              <ul className="max-h-64 space-y-1 overflow-y-auto">
                {errors.map((e, i) => (
                  <li key={i}>
                    {e.row > 0 && <strong>Row {e.row}: </strong>}
                    {e.message}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {rows.length > 0 && (
            <>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full min-w-[820px] text-left">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-3 py-2">Row</th>
                      <th className="px-3 py-2">Tank</th>
                      <th className="px-3 py-2">When</th>
                      <th className="px-3 py-2">Level</th>
                      <th className="px-3 py-2">Storage</th>
                      <th className="px-3 py-2">Capacity</th>
                      <th className="px-3 py-2">In / out</th>
                      <th className="px-3 py-2">Gates open</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, PREVIEW_ROWS).map((r) => (
                      <tr key={r.row} className="border-t">
                        <td className="px-3 py-2 text-muted-foreground">{r.row}</td>
                        <td className="px-3 py-2 font-semibold">{r.dam_name}</td>
                        <td className="px-3 py-2">{fmtTime.format(new Date(r.recorded_at))}</td>
                        <td className="px-3 py-2">{num(r.water_level_ft)}</td>
                        <td className="px-3 py-2">{num(r.storage_mcm)}</td>
                        <td className="px-3 py-2">{r.capacity_pct === null ? "auto" : `${r.capacity_pct}%`}</td>
                        <td className="px-3 py-2">
                          {num(r.inflow)} / {num(r.outflow)}
                        </td>
                        <td className="px-3 py-2">{r.open_gate_labels.join(", ") || "None"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {rows.length > PREVIEW_ROWS && (
                <p className="text-muted-foreground">Showing the first {PREVIEW_ROWS} of {rows.length} rows.</p>
              )}
              <button type="button" disabled={pending} onClick={() => run("import")} className={buttonClass("primary", "lg")}>
                {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
                Save {rows.length} reading(s)
              </button>
            </>
          )}
        </section>
      )}

      {state.stage === "done" && (
        <Link href="/admin" className={buttonClass("secondary")}>
          Back to dashboard
        </Link>
      )}
    </div>
  )
}
