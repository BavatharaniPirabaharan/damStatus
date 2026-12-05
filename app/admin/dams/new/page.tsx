import { createDam } from "@/app/actions/dams"
import { ActionForm } from "@/components/action-form"
import { DamFields } from "@/components/admin/dam-fields"
import { PageHeader } from "@/components/admin/page-header"
import { SubmitButton } from "@/components/form-bits"
import { isSuperAdmin, requireProfile } from "@/lib/auth"
import { getManagedDistricts } from "@/lib/data/admin"
import { cardClass } from "@/lib/ui"

export const metadata = { title: "Add tank" }

export default async function NewDamPage() {
  const profile = await requireProfile()
  const districts = isSuperAdmin(profile) ? await getManagedDistricts(profile) : undefined
  return (
    <>
      <PageHeader title="Add a tank" description="You can fill in the levels now or later." />
      <ActionForm action={createDam} className={`${cardClass} space-y-6`}>
        <DamFields districts={districts} showGateCount />
        <SubmitButton size="lg" pendingText="Saving…">
          Add tank
        </SubmitButton>
      </ActionForm>
    </>
  )
}
