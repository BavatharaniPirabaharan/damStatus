import Link from "next/link"
import { StatusBadge } from "@/components/status-badge"
import { STATUS_LABEL } from "@/components/admin/labels"
import { UNITS } from "@/lib/config"
import { formatNumber, formatRelative } from "@/lib/i18n"
import { shownStatus } from "@/lib/status"
import { cardClass } from "@/lib/ui"
import type { DamWithLatest } from "@/lib/types"
import { cn } from "@/lib/utils"

export function DamTable({ dams, showRules = false }: { dams: (DamWithLatest & { rule_count: number })[]; showRules?: boolean }) {
  return (
    <div className={cn(cardClass, "overflow-x-auto p-0")}>
      <table className="w-full min-w-[680px] text-left">
        <thead className="border-b bg-muted">
          <tr>
            <th className="px-4 py-3">Tank</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Water level</th>
            <th className="px-4 py-3">Gates open</th>
            {showRules && <th className="px-4 py-3">Rules</th>}
            <th className="px-4 py-3">Last reading</th>
          </tr>
        </thead>
        <tbody>
          {dams.map((dam) => (
            <tr key={dam.id} className="border-b last:border-0 hover:bg-muted/50">
              <td className="px-4 py-3">
                <Link href={`/admin/dams/${dam.id}`} className="font-semibold text-primary hover:underline">
                  {dam.name}
                </Link>
                <span className="block text-sm text-muted-foreground">{dam.district_name}</span>
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={shownStatus(dam, dam.latest)} label={STATUS_LABEL[shownStatus(dam, dam.latest)]} size="sm" />
                {dam.manual_status && <span className="mt-1 block text-sm text-muted-foreground">Set by hand</span>}
              </td>
              <td className="px-4 py-3">
                {dam.latest?.water_level_ft != null ? `${formatNumber(dam.latest.water_level_ft, "en")} ${UNITS.level}` : "–"}
              </td>
              <td className="px-4 py-3">
                {dam.gates.length ? `${dam.gates.filter((g) => g.is_open).length} of ${dam.gates.length}` : "–"}
              </td>
              {showRules && <td className="px-4 py-3">{dam.rule_count || <span className="text-caution-ink">None</span>}</td>}
              <td className="px-4 py-3 text-muted-foreground">
                {dam.latest ? formatRelative(dam.latest.recorded_at, "en") : "Never"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
