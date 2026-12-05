import { addGate, deleteGate, renameGate, updateGates } from "@/app/actions/dams"
import { ActionForm } from "@/components/action-form"
import { ConfirmSubmit, SubmitButton } from "@/components/form-bits"
import { UNITS } from "@/lib/config"
import { formatRelative } from "@/lib/i18n"
import { cardClass, inputClass, labelClass } from "@/lib/ui"
import type { Dam, Gate } from "@/lib/types"

export function GatesTab({ dam, gates, superAdmin }: { dam: Dam; gates: Gate[]; superAdmin: boolean }) {
  return (
    <div className="space-y-6">
      <section className={cardClass}>
        <h2 className="mb-1 text-xl font-bold">Gate positions now</h2>
        <p className="mb-4 text-muted-foreground">
          Tick the gates that are open. The public page shows this straight away. Saving a reading with gates ticked also
          updates this.
        </p>
        {gates.length === 0 ? (
          <p className="text-muted-foreground">
            This tank has no gates yet.{superAdmin ? " Add them below." : " Ask the super admin to add them."}
          </p>
        ) : (
          <ActionForm action={updateGates} className="space-y-4">
            <input type="hidden" name="dam_id" value={dam.id} />
            <ul className="divide-y rounded-lg border">
              {gates.map((g) => (
                <li key={g.id} className="flex flex-wrap items-center gap-4 px-4 py-3">
                  <label className="flex min-w-40 cursor-pointer items-center gap-3 font-semibold">
                    <input type="checkbox" name={`open_${g.id}`} defaultChecked={g.is_open} className="size-6 accent-primary" />
                    {g.label}
                  </label>
                  <label className="flex items-center gap-2">
                    <span className="text-muted-foreground">Opened by</span>
                    <input
                      name={`opening_${g.id}`}
                      type="number"
                      step="any"
                      min={0}
                      defaultValue={g.opening_ft ?? ""}
                      className={`${inputClass} w-28`}
                      aria-label={`${g.label} opening in ${UNITS.opening}`}
                    />
                    <span className="text-muted-foreground">{UNITS.opening}</span>
                  </label>
                  <span className="ml-auto text-sm text-muted-foreground">Changed {formatRelative(g.updated_at, "en")}</span>
                </li>
              ))}
            </ul>
            <SubmitButton pendingText="Saving…">Save gate positions</SubmitButton>
          </ActionForm>
        )}
      </section>

      {superAdmin && (
        <section className={cardClass}>
          <h2 className="mb-1 text-xl font-bold">Manage gates</h2>
          <p className="mb-4 text-muted-foreground">Only the super admin can add, rename or remove gates.</p>
          {gates.length > 0 && (
            <ul className="mb-5 space-y-2">
              {gates.map((g) => (
                <li key={g.id} className="flex flex-wrap items-start gap-2">
                  <ActionForm action={renameGate} className="flex flex-1 flex-wrap items-start gap-2">
                    <input type="hidden" name="gate_id" value={g.id} />
                    <input
                      name="label"
                      defaultValue={g.label}
                      required
                      maxLength={40}
                      className={`${inputClass} max-w-xs`}
                      aria-label="Gate name"
                    />
                    <SubmitButton variant="secondary">Rename</SubmitButton>
                  </ActionForm>
                  <form action={deleteGate}>
                    <input type="hidden" name="gate_id" value={g.id} />
                    <ConfirmSubmit message={`Remove ${g.label}?`} size="md">
                      Remove
                    </ConfirmSubmit>
                  </form>
                </li>
              ))}
            </ul>
          )}
          <ActionForm action={addGate} resetOnSuccess className="flex flex-wrap items-end gap-2">
            <input type="hidden" name="dam_id" value={dam.id} />
            <div>
              <label htmlFor="new-gate" className={labelClass}>
                New gate name
              </label>
              <input
                id="new-gate"
                name="label"
                required
                maxLength={40}
                placeholder={`Gate ${gates.length + 1}`}
                className={`${inputClass} max-w-xs`}
              />
            </div>
            <SubmitButton>Add gate</SubmitButton>
          </ActionForm>
        </section>
      )}
    </div>
  )
}
