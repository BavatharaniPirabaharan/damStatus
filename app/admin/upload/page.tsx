import { Download } from "lucide-react"
import { PageHeader } from "@/components/admin/page-header"
import { ImportForm } from "@/components/admin/import-form"
import { buttonClass, cardClass } from "@/lib/ui"

export const metadata = { title: "Upload Excel" }

export default function UploadPage() {
  return (
    <>
      <PageHeader title="Upload readings from Excel" description="Add many readings at once." />
      <ol className="mb-6 grid gap-4 md:grid-cols-3">
        <li className={cardClass}>
          <p className="mb-2 text-lg font-bold">1. Get the template</p>
          <p className="mb-4 text-muted-foreground">It already lists your tanks and their gate names.</p>
          <a href="/admin/upload/template" className={buttonClass("secondary")}>
            <Download aria-hidden className="size-4" /> Download template
          </a>
        </li>
        <li className={cardClass}>
          <p className="mb-2 text-lg font-bold">2. Fill it in</p>
          <p className="text-muted-foreground">
            One row per reading. Use the &quot;How to fill&quot; sheet if unsure. Your own sheet works too, as long as the
            first row has the same column names.
          </p>
        </li>
        <li className={cardClass}>
          <p className="mb-2 text-lg font-bold">3. Check and upload</p>
          <p className="text-muted-foreground">We check every row first and show any problems before anything is saved.</p>
        </li>
      </ol>
      <ImportForm />
    </>
  )
}
