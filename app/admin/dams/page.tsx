import Link from "next/link"
import { Plus } from "lucide-react"
import { DamTable } from "@/components/admin/dam-table"
import { PageHeader } from "@/components/admin/page-header"
import { requireProfile } from "@/lib/auth"
import { getManagedDams } from "@/lib/data/admin"
import { buttonClass, cardClass } from "@/lib/ui"

export const metadata = { title: "Tanks" }

export default async function DamsPage() {
  const profile = await requireProfile()
  const dams = await getManagedDams(profile)
  return (
    <>
      <PageHeader
        title="Tanks"
        description="Open a tank to enter readings, set its status, change gates or edit its details."
        actions={
          <Link href="/admin/dams/new" className={buttonClass("primary")}>
            <Plus aria-hidden className="size-4" /> Add tank
          </Link>
        }
      />
      {dams.length === 0 ? <p className={cardClass}>No tanks yet.</p> : <DamTable dams={dams} showRules />}
    </>
  )
}
