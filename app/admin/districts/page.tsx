import { createDistrict, deleteDistrict, renameDistrict } from "@/app/actions/users"
import { ActionForm } from "@/components/action-form"
import { PageHeader } from "@/components/admin/page-header"
import { ConfirmSubmit, SubmitButton } from "@/components/form-bits"
import { requireSuperAdmin } from "@/lib/auth"
import { getDistrictsWithCounts } from "@/lib/data/admin"
import { cardClass, inputClass, labelClass } from "@/lib/ui"

export const metadata = { title: "Districts" }

export default async function DistrictsPage() {
  await requireSuperAdmin()
  const districts = await getDistrictsWithCounts()
  return (
    <>
      <PageHeader title="Districts" />
      <ActionForm action={createDistrict} resetOnSuccess className={`${cardClass} mb-6 flex flex-wrap items-end gap-3`}>
        <div>
          <label htmlFor="new-district" className={labelClass}>
            New district
          </label>
          <input id="new-district" name="name" required maxLength={60} className={inputClass} />
        </div>
        <SubmitButton>Add district</SubmitButton>
      </ActionForm>

      <ul className="grid gap-4 md:grid-cols-2">
        {districts.map((d) => (
          <li key={d.id} className={`${cardClass} space-y-4`}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-xl font-bold text-primary-deep">{d.name}</h2>
              <span className="text-muted-foreground">{d.dam_count} tank(s)</span>
            </div>
            <p>
              <span className="text-muted-foreground">Admins: </span>
              {d.admins.length ? d.admins.map((a) => `${a.full_name}${a.is_active ? "" : " (disabled)"}`).join(", ") : "None yet"}
            </p>
            <ActionForm action={renameDistrict} className="flex flex-wrap items-end gap-2">
              <input type="hidden" name="district_id" value={d.id} />
              <input name="name" defaultValue={d.name} required maxLength={60} aria-label="District name" className={`${inputClass} max-w-xs`} />
              <SubmitButton variant="secondary">Rename</SubmitButton>
            </ActionForm>
            <ActionForm action={deleteDistrict}>
              <input type="hidden" name="district_id" value={d.id} />
              <ConfirmSubmit
                message={`Delete the ${d.name} district? This cannot be undone.`}
                disabled={d.dam_count > 0}
                title={d.dam_count ? "Move or delete its tanks first" : undefined}
              >
                Delete district
              </ConfirmSubmit>
            </ActionForm>
          </li>
        ))}
      </ul>
    </>
  )
}
