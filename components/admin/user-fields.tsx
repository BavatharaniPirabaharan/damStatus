import { inputClass, labelClass } from "@/lib/ui"
import type { District, Profile } from "@/lib/types"

export function UserFields({
  user,
  districts,
  idPrefix,
}: {
  user?: Profile
  districts: Pick<District, "id" | "name">[]
  idPrefix: string
}) {
  const id = (name: string) => `${idPrefix}-${name}`
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor={id("name")} className={labelClass}>
          Full name *
        </label>
        <input id={id("name")} name="full_name" required maxLength={120} defaultValue={user?.full_name} className={inputClass} />
      </div>
      <div>
        <label htmlFor={id("email")} className={labelClass}>
          Email *
        </label>
        <input id={id("email")} name="email" type="email" required defaultValue={user?.email} className={inputClass} />
      </div>
      <div>
        <label htmlFor={id("role")} className={labelClass}>
          Role
        </label>
        <select id={id("role")} name="role" defaultValue={user?.role ?? "admin"} className={inputClass}>
          <option value="admin">District admin</option>
          <option value="super_admin">Super admin (everything)</option>
        </select>
      </div>
      <div>
        <label htmlFor={id("district")} className={labelClass}>
          District <span className="font-normal text-muted-foreground">(for district admins)</span>
        </label>
        <select id={id("district")} name="district_id" defaultValue={user?.district_id ?? ""} className={inputClass}>
          <option value="">—</option>
          {districts.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
