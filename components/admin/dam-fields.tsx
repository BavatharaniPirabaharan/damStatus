import { UNITS } from "@/lib/config"
import { hintClass, inputClass, labelClass } from "@/lib/ui"
import type { Dam, District } from "@/lib/types"

export function DamFields({
  dam,
  districts,
  showGateCount = false,
}: {
  dam?: Dam
  districts?: Pick<District, "id" | "name">[]
  showGateCount?: boolean
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="name" className={labelClass}>
          Tank name *
        </label>
        <input id="name" name="name" required maxLength={120} defaultValue={dam?.name} className={inputClass} />
      </div>

      {districts && (
        <div>
          <label htmlFor="district_id" className={labelClass}>
            District *
          </label>
          <select id="district_id" name="district_id" required defaultValue={dam?.district_id ?? ""} className={inputClass}>
            <option value="" disabled>
              Choose…
            </option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {showGateCount && (
        <div>
          <label htmlFor="gate_count" className={labelClass}>
            Number of gates
          </label>
          <input id="gate_count" name="gate_count" type="number" min={0} max={50} defaultValue={1} className={inputClass} />
          <p className={hintClass}>They are named Gate 1, Gate 2… The super admin can rename them later.</p>
        </div>
      )}

      <NumberField id="fsl_ft" label={`Full supply level, FSL (${UNITS.level})`} value={dam?.fsl_ft} />
      <NumberField id="hfl_ft" label={`High flood level, HFL (${UNITS.level})`} value={dam?.hfl_ft} />
      <NumberField id="btl_ft" label={`Bed level (${UNITS.level})`} value={dam?.btl_ft} />
      <NumberField id="capacity_at_fsl_mcm" label={`Capacity at FSL (${UNITS.storage})`} value={dam?.capacity_at_fsl_mcm} />

      <div className="sm:col-span-2">
        <label htmlFor="description" className={labelClass}>
          Description <span className="font-normal text-muted-foreground">(shown to the public)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          maxLength={4000}
          defaultValue={dam?.description ?? ""}
          className={inputClass}
        />
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="image" className={labelClass}>
          Picture <span className="font-normal text-muted-foreground">(optional, under 5 MB)</span>
        </label>
        <input id="image" name="image" type="file" accept="image/*" className={inputClass} />
        {dam?.image_url && (
          <div className="mt-3 flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={dam.image_url} alt="" className="h-20 w-32 rounded-lg border object-cover" />
            <label className="flex items-center gap-2">
              <input type="checkbox" name="remove_image" className="size-5 accent-primary" />
              Remove this picture
            </label>
          </div>
        )}
      </div>
    </div>
  )
}

function NumberField({ id, label, value }: { id: string; label: string; value?: number | null }) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input id={id} name={id} type="number" step="any" defaultValue={value ?? ""} className={inputClass} />
    </div>
  )
}
