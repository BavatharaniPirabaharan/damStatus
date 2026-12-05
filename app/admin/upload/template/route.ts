import { requireProfile } from "@/lib/auth"
import { getManagedDams } from "@/lib/data/admin"
import { buildTemplate } from "@/lib/excel"
import { colomboDateOnly } from "@/lib/time"

export async function GET() {
  const profile = await requireProfile()
  const dams = await getManagedDams(profile)
  const file = await buildTemplate(dams.map((d) => ({ id: d.id, name: d.name, district_name: d.district_name, gates: d.gates })))
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="dam-readings-template-${colomboDateOnly(new Date())}.xlsx"`,
      "Cache-Control": "no-store",
    },
  })
}
