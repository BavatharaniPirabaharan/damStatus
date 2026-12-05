import { deleteDam, updateDam } from "@/app/actions/dams"
import { ActionForm } from "@/components/action-form"
import { DamFields } from "@/components/admin/dam-fields"
import { ConfirmSubmit, SubmitButton } from "@/components/form-bits"
import { cardClass } from "@/lib/ui"
import type { Dam, District } from "@/lib/types"

export function DetailsTab({
  dam,
  districts,
  superAdmin,
}: {
  dam: Dam
  districts?: Pick<District, "id" | "name">[]
  superAdmin: boolean
}) {
  return (
    <div className="space-y-6">
      <ActionForm action={updateDam} className={`${cardClass} space-y-6`}>
        <input type="hidden" name="dam_id" value={dam.id} />
        <DamFields dam={dam} districts={superAdmin ? districts : undefined} />
        <SubmitButton size="lg" pendingText="Saving…">
          Save details
        </SubmitButton>
      </ActionForm>

      {superAdmin && (
        <section className={`${cardClass} border-critical`}>
          <h2 className="mb-1 text-xl font-bold text-critical-ink">Delete this tank</h2>
          <p className="mb-4">This removes the tank and all its readings, rules and history. It cannot be undone.</p>
          <form action={deleteDam}>
            <input type="hidden" name="dam_id" value={dam.id} />
            <ConfirmSubmit message={`Delete ${dam.name} and all its readings? This cannot be undone.`} size="md">
              Delete tank
            </ConfirmSubmit>
          </form>
        </section>
      )}
    </div>
  )
}
