import Link from "next/link"
import { addReading, deleteReading } from "@/app/actions/readings"
import { ActionForm } from "@/components/action-form"
import { STATUS_LABEL } from "@/components/admin/labels"
import { ConfirmSubmit, SubmitButton } from "@/components/form-bits"
import { StatusBadge } from "@/components/status-badge"
import { READINGS_PAGE_SIZE, UNITS } from "@/lib/config"
import { formatDateTime, formatNumber } from "@/lib/i18n"
import { isoToColomboLocal } from "@/lib/time"
import { buttonClass, cardClass, hintClass, inputClass, labelClass } from "@/lib/ui"
import type { Dam, Gate, Reading } from "@/lib/types"
import { cn } from "@/lib/utils"

const FIELDS = [
  { id: "water_level_ft", label: `Water level (${UNITS.level})` },
  { id: "storage_mcm", label: `Storage (${UNITS.storage})` },
  { id: "capacity_pct", label: "Capacity (%)", hint: "Leave empty to work it out from storage" },
  { id: "inflow", label: `Inflow (${UNITS.flow})` },
  { id: "outflow", label: `Outflow / spill (${UNITS.flow})` },
]

export function ReadingsTab({
  dam,
  gates,
  readings,
  readingCount,
  page,
}: {
  dam: Dam
  gates: Gate[]
  readings: Reading[]
  readingCount: number
  page: number
}) {
  const pages = Math.max(1, Math.ceil(readingCount / READINGS_PAGE_SIZE))
  const num = (v: number | null) => (v === null ? "–" : formatNumber(v, "en"))

  return (
    <div className="space-y-6">
      <section className={cardClass}>
        <h2 className="mb-1 text-xl font-bold">Add a reading</h2>
        <p className="mb-4 text-muted-foreground">
          For many readings at once, use{" "}
          <Link href="/admin/upload" className="font-semibold text-primary hover:underline">
            Upload Excel
          </Link>
          .
        </p>
        <ActionForm action={addReading} resetOnSuccess className="space-y-5">
          <input type="hidden" name="dam_id" value={dam.id} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="recorded_at" className={labelClass}>
                Date and time *
              </label>
              <input
                id="recorded_at"
                name="recorded_at"
                type="datetime-local"
                required
                defaultValue={isoToColomboLocal()}
                className={inputClass}
              />
              <p className={hintClass}>Sri Lanka time</p>
            </div>
            {FIELDS.map((f) => (
              <div key={f.id}>
                <label htmlFor={f.id} className={labelClass}>
                  {f.label}
                </label>
                <input id={f.id} name={f.id} type="number" step="any" min={f.id === "water_level_ft" ? undefined : 0} className={inputClass} />
                {f.hint && <p className={hintClass}>{f.hint}</p>}
              </div>
            ))}
          </div>

          {gates.length > 0 && (
            <fieldset>
              <legend className={labelClass}>Which gates are open?</legend>
              <div className="flex flex-wrap gap-2">
                {gates.map((g) => (
                  <label
                    key={g.id}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border-2 px-3.5 py-2 has-[:checked]:border-primary has-[:checked]:bg-primary/10"
                  >
                    <input type="checkbox" name="open_gates" value={g.label} defaultChecked={g.is_open} className="size-5 accent-primary" />
                    {g.label}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div>
            <label htmlFor="reading-note" className={labelClass}>
              Note <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input id="reading-note" name="note" maxLength={500} className={inputClass} />
          </div>
          <SubmitButton size="lg" pendingText="Saving…">
            Save reading
          </SubmitButton>
        </ActionForm>
      </section>

      <section className={cn(cardClass, "p-0")}>
        <div className="flex items-baseline justify-between gap-3 p-5 pb-3">
          <h2 className="text-xl font-bold">Readings</h2>
          <span className="text-muted-foreground">{readingCount} in total</span>
        </div>
        {readings.length === 0 ? (
          <p className="px-5 pb-5 text-muted-foreground">No readings yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="border-y bg-muted">
                <tr>
                  <th className="px-4 py-2.5">When</th>
                  <th className="px-4 py-2.5">Level</th>
                  <th className="px-4 py-2.5">Storage</th>
                  <th className="px-4 py-2.5">Capacity</th>
                  <th className="px-4 py-2.5">In / out</th>
                  <th className="px-4 py-2.5">Gates open</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {readings.map((r) => (
                  <tr key={r.id} className="border-b last:border-0">
                    <td className="px-4 py-2.5">
                      {formatDateTime(r.recorded_at, "en")}
                      <span className="block text-sm text-muted-foreground">
                        {r.source === "excel" ? "Excel" : "Form"}
                        {r.note ? ` · ${r.note}` : ""}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">{num(r.water_level_ft)}</td>
                    <td className="px-4 py-2.5">{num(r.storage_mcm)}</td>
                    <td className="px-4 py-2.5">{r.capacity_pct === null ? "–" : `${num(r.capacity_pct)}%`}</td>
                    <td className="px-4 py-2.5">
                      {num(r.inflow)} / {num(r.outflow)}
                    </td>
                    <td className="px-4 py-2.5">{r.open_gate_labels.length ? r.open_gate_labels.join(", ") : "None"}</td>
                    <td className="px-4 py-2.5">
                      {r.status && <StatusBadge status={r.status} label={STATUS_LABEL[r.status]} size="sm" />}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <form action={deleteReading}>
                        <input type="hidden" name="reading_id" value={r.id} />
                        <ConfirmSubmit message="Delete this reading? This cannot be undone." variant="secondary">
                          Delete
                        </ConfirmSubmit>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pages > 1 && (
          <nav className="flex items-center justify-between gap-3 border-t p-4" aria-label="Pages">
            {page > 1 ? (
              <Link href={`?tab=readings&page=${page - 1}`} className={buttonClass("secondary", "sm")}>
                ← Newer
              </Link>
            ) : (
              <span />
            )}
            <span className="text-muted-foreground">
              Page {page} of {pages}
            </span>
            {page < pages ? (
              <Link href={`?tab=readings&page=${page + 1}`} className={buttonClass("secondary", "sm")}>
                Older →
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </section>
    </div>
  )
}
