import type { NextRequest } from "next/server"
import { requireProfile } from "@/lib/auth"
import { getAnalytics, getManagedDams } from "@/lib/data/admin"
import { buildExport } from "@/lib/excel"
import { parseRange } from "@/lib/analytics-range"

export async function GET(request: NextRequest) {
  const profile = await requireProfile()
  const dams = await getManagedDams(profile)
  const sp = request.nextUrl.searchParams
  const range = parseRange(
    { dams: sp.getAll("dams"), from: sp.get("from") ?? undefined, to: sp.get("to") ?? undefined },
    dams.map((d) => d.id),
  )
  const data = await getAnalytics(profile, range)
  const file = await buildExport({
    title: `Dam readings ${range.fromDate} to ${range.toDate}`,
    summary: data.summary,
    readings: data.exportReadings,
    events: data.exportEvents,
  })
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="dam-history-${range.fromDate}-to-${range.toDate}.xlsx"`,
      "Cache-Control": "no-store",
    },
  })
}
