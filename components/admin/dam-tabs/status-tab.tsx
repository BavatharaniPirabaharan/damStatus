import { addRule, addSuggestedRules, deleteRule, setManualStatus } from "@/app/actions/dams"
import { ActionForm } from "@/components/action-form"
import { REASON_LABEL, STATUS_LABEL } from "@/components/admin/labels"
import { ConfirmSubmit, SubmitButton } from "@/components/form-bits"
import { StatusBadge, STATUS_STYLES } from "@/components/status-badge"
import { METRICS, metricMeta, OPERATORS, operatorLabel, STATUS_ORDER } from "@/lib/config"
import { formatDateTime, formatNumber } from "@/lib/i18n"
import { currentValues, evaluateRules, suggestedRules } from "@/lib/status"
import { buttonClass, cardClass, hintClass, inputClass, labelClass } from "@/lib/ui"
import type { Dam, Reading, ShownStatus, StatusEvent, StatusRule } from "@/lib/types"
import { cn } from "@/lib/utils"

function ruleSentence(rule: Pick<StatusRule, "status" | "metric" | "operator" | "value">) {
  const meta = metricMeta(rule.metric)
  return (
    <>
      <StatusBadge status={rule.status} label={STATUS_LABEL[rule.status]} size="sm" /> if{" "}
      <strong>{meta.label.toLowerCase()}</strong> {operatorLabel(rule.operator)}{" "}
      <strong>
        {formatNumber(rule.value, "en")} {meta.unit}
      </strong>
    </>
  )
}

export function StatusTab({
  dam,
  rules,
  latest,
  status,
  gatesOpen,
  events,
  manualSetBy,
}: {
  dam: Dam
  rules: StatusRule[]
  latest: Reading | null
  status: ShownStatus
  gatesOpen: number | null
  events: StatusEvent[]
  manualSetBy: string | null
}) {
  const ruleResult = evaluateRules(rules, currentValues(latest, gatesOpen))
  const suggestions = suggestedRules(dam)

  return (
    <div className="space-y-6">
      <section className={cn(cardClass, "border-2", STATUS_STYLES[status].border)}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Status now</h2>
          <StatusBadge status={status} label={STATUS_LABEL[status]} size="lg" />
        </div>
        <p className="mt-3 text-lg">
          {dam.manual_status ? (
            <>
              Set by hand{manualSetBy ? ` by ${manualSetBy}` : ""}
              {dam.manual_status_set_at ? ` on ${formatDateTime(dam.manual_status_set_at, "en")}` : ""}. Automatic rules
              are paused until you switch back to automatic.
            </>
          ) : rules.length === 0 ? (
            "No rules yet, so the status stays Normal unless you set it by hand. Add rules below."
          ) : ruleResult.matched.length > 0 ? (
            <>Automatic. {ruleResult.matched.length === 1 ? "This rule matches" : "These rules match"} right now:</>
          ) : latest ? (
            "Automatic. The latest reading does not match any rule, so the tank is Normal."
          ) : (
            "Automatic. No readings yet, so the public sees “No data yet”."
          )}
        </p>
        {!dam.manual_status && ruleResult.matched.length > 0 && (
          <ul className="mt-2 space-y-1">
            {ruleResult.matched.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-1.5">
                {ruleSentence(r)}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={cardClass}>
        <h2 className="mb-1 text-xl font-bold">Set the status by hand</h2>
        <p className="mb-4 text-muted-foreground">
          Use this when you know something the readings do not show. Choose Automatic to let the rules decide again.
        </p>
        <ActionForm action={setManualStatus} className="space-y-4">
          <input type="hidden" name="dam_id" value={dam.id} />
          <fieldset className="flex flex-wrap gap-2">
            <legend className="sr-only">Status</legend>
            {(["auto", ...STATUS_ORDER] as const).map((value) => (
              <label
                key={value}
                className="flex cursor-pointer items-center gap-2 rounded-lg border-2 px-4 py-2.5 font-semibold has-[:checked]:border-primary has-[:checked]:bg-primary/10"
              >
                <input
                  type="radio"
                  name="manual_status"
                  value={value}
                  defaultChecked={(dam.manual_status ?? "auto") === value}
                  className="size-5 accent-primary"
                />
                {value === "auto" ? "Automatic (use rules)" : STATUS_LABEL[value]}
              </label>
            ))}
          </fieldset>
          <div>
            <label htmlFor="note" className={labelClass}>
              Note for the public <span className="font-normal text-muted-foreground">(optional, only when set by hand)</span>
            </label>
            <textarea
              id="note"
              name="note"
              rows={2}
              maxLength={500}
              defaultValue={dam.manual_status_note ?? ""}
              placeholder="e.g. Spill gates will be opened at 4 pm. People downstream should move to higher ground."
              className={inputClass}
            />
          </div>
          <SubmitButton pendingText="Saving…">Save status</SubmitButton>
        </ActionForm>
      </section>

      <section className={cardClass}>
        <h2 className="mb-1 text-xl font-bold">Automatic rules</h2>
        <p className="mb-4 text-muted-foreground">
          After every new reading the tank gets the most serious status whose rule matches. If no rule matches, it is
          Normal.
        </p>

        {rules.length > 0 ? (
          <ul className="mb-5 divide-y rounded-lg border">
            {rules.map((rule) => (
              <li key={rule.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <span className="flex flex-wrap items-center gap-1.5">Set {ruleSentence(rule)}</span>
                <form action={deleteRule}>
                  <input type="hidden" name="rule_id" value={rule.id} />
                  <ConfirmSubmit message="Delete this rule?" variant="secondary">
                    Delete
                  </ConfirmSubmit>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mb-5 rounded-lg border border-caution bg-caution-soft p-4">
            <p className="mb-2 font-semibold">This tank has no rules yet. Suggested starting rules:</p>
            <ul className="mb-3 space-y-1">
              {suggestions.map((r, i) => (
                <li key={i} className="flex flex-wrap items-center gap-1.5">
                  Set {ruleSentence(r)}
                </li>
              ))}
            </ul>
            <form action={addSuggestedRules}>
              <input type="hidden" name="dam_id" value={dam.id} />
              <SubmitButton variant="secondary" size="sm">
                Add these rules
              </SubmitButton>
            </form>
            {(dam.fsl_ft == null || dam.hfl_ft == null) && (
              <p className={hintClass}>Fill in FSL and HFL on the Details tab to get level-based suggestions.</p>
            )}
          </div>
        )}

        <ActionForm action={addRule} resetOnSuccess className="flex flex-wrap items-end gap-3 rounded-lg bg-muted p-4">
          <input type="hidden" name="dam_id" value={dam.id} />
          <span className="pb-2.5 font-semibold">Set</span>
          <div>
            <label htmlFor="rule-status" className="sr-only">
              Status
            </label>
            <select id="rule-status" name="status" defaultValue="critical" className={inputClass}>
              <option value="critical">Critical</option>
              <option value="caution">Caution</option>
            </select>
          </div>
          <span className="pb-2.5 font-semibold">if</span>
          <div>
            <label htmlFor="rule-metric" className="sr-only">
              What to check
            </label>
            <select id="rule-metric" name="metric" defaultValue="water_level_ft" className={inputClass}>
              {METRICS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label} ({m.unit})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="rule-operator" className="sr-only">
              Condition
            </label>
            <select id="rule-operator" name="operator" defaultValue="gte" className={inputClass}>
              {OPERATORS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="w-32">
            <label htmlFor="rule-value" className="sr-only">
              Value
            </label>
            <input id="rule-value" name="value" type="number" step="any" required placeholder="Value" className={inputClass} />
          </div>
          <SubmitButton>Add rule</SubmitButton>
        </ActionForm>
      </section>

      <section className={cardClass}>
        <h2 className="mb-3 text-xl font-bold">Recent status changes</h2>
        {events.length === 0 ? (
          <p className="text-muted-foreground">No changes yet.</p>
        ) : (
          <ul className="divide-y">
            {events.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="flex flex-wrap items-center gap-2">
                  {e.from_status && <StatusBadge status={e.from_status} label={STATUS_LABEL[e.from_status]} size="sm" />}→
                  <StatusBadge status={e.to_status} label={STATUS_LABEL[e.to_status]} size="sm" />
                  <span className="text-muted-foreground">{REASON_LABEL[e.reason] ?? e.reason}</span>
                </span>
                <span className="text-muted-foreground">
                  {formatDateTime(e.created_at, "en")}
                  {e.emails_sent > 0 && ` · ${e.emails_sent} email(s) sent`}
                </span>
              </li>
            ))}
          </ul>
        )}
        <a href="/admin/activity" className={buttonClass("ghost", "sm", "mt-2 -ml-3")}>
          Full status log
        </a>
      </section>
    </div>
  )
}
