import { CheckCircle2, UserPlus, XCircle } from "lucide-react"
import { createUser, deleteUser, setUserPassword, updateUser } from "@/app/actions/users"
import { ActionForm } from "@/components/action-form"
import { PageHeader } from "@/components/admin/page-header"
import { UserFields } from "@/components/admin/user-fields"
import { ConfirmSubmit, SubmitButton } from "@/components/form-bits"
import { requireSuperAdmin } from "@/lib/auth"
import { getManagedDistricts, getUsers } from "@/lib/data/admin"
import { formatDate } from "@/lib/i18n"
import { cardClass, hintClass, inputClass, labelClass } from "@/lib/ui"
import { cn } from "@/lib/utils"

export const metadata = { title: "Admins" }

export default async function UsersPage() {
  const me = await requireSuperAdmin()
  const [users, districts] = await Promise.all([getUsers(), getManagedDistricts(me)])

  return (
    <>
      <PageHeader title="Admins" description="Who can sign in, and which district each person looks after." />

      <details className={cn(cardClass, "mb-6")}>
        <summary className="flex cursor-pointer items-center gap-2 text-lg font-bold text-primary">
          <UserPlus aria-hidden className="size-5" /> Add a person
        </summary>
        <ActionForm action={createUser} resetOnSuccess className="mt-5 space-y-4">
          <UserFields districts={districts} idPrefix="new" />
          <div className="max-w-sm">
            <label htmlFor="new-password" className={labelClass}>
              Starting password *
            </label>
            <input id="new-password" name="password" type="text" required minLength={8} autoComplete="off" className={inputClass} />
            <p className={hintClass}>At least 8 characters. Give it to them privately; they can change it in My account.</p>
          </div>
          <SubmitButton pendingText="Adding…">Add person</SubmitButton>
        </ActionForm>
      </details>

      <ul className="space-y-3">
        {users.map((u) => (
          <li key={u.id} className={cardClass}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-lg font-bold">
                  {u.full_name}
                  {u.id === me.id && <span className="ml-2 text-sm font-normal text-muted-foreground">(you)</span>}
                </p>
                <p className="text-muted-foreground">{u.email}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="rounded-full bg-secondary px-3 py-1 font-semibold text-secondary-foreground">
                  {u.role === "super_admin" ? "Super admin" : `${u.district_name ?? "No district"} admin`}
                </span>
                {u.is_active ? (
                  <span className="flex items-center gap-1 font-semibold text-normal-ink">
                    <CheckCircle2 aria-hidden className="size-4" /> Active
                  </span>
                ) : (
                  <span className="flex items-center gap-1 font-semibold text-critical-ink">
                    <XCircle aria-hidden className="size-4" /> Disabled
                  </span>
                )}
                <span className="text-muted-foreground">Added {formatDate(u.created_at, "en")}</span>
              </div>
            </div>

            <details className="mt-3">
              <summary className="cursor-pointer font-semibold text-primary">Edit</summary>
              <div className="mt-4 space-y-6 border-t pt-4">
                <ActionForm action={updateUser} className="space-y-4">
                  <input type="hidden" name="user_id" value={u.id} />
                  <UserFields user={u} districts={districts} idPrefix={u.id} />
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="is_active" defaultChecked={u.is_active} className="size-5 accent-primary" />
                    Can sign in (untick to disable without deleting)
                  </label>
                  <SubmitButton pendingText="Saving…">Save</SubmitButton>
                </ActionForm>

                <ActionForm action={setUserPassword} resetOnSuccess className="flex flex-wrap items-end gap-3">
                  <input type="hidden" name="user_id" value={u.id} />
                  <div>
                    <label htmlFor={`${u.id}-pw`} className={labelClass}>
                      Set a new password
                    </label>
                    <input id={`${u.id}-pw`} name="password" type="text" required minLength={8} autoComplete="off" className={inputClass} />
                  </div>
                  <SubmitButton variant="secondary">Set password</SubmitButton>
                </ActionForm>

                {u.id !== me.id && (
                  <form action={deleteUser}>
                    <input type="hidden" name="user_id" value={u.id} />
                    <ConfirmSubmit message={`Delete ${u.full_name}? They will not be able to sign in again.`} size="md">
                      Delete this person
                    </ConfirmSubmit>
                  </form>
                )}
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  )
}
