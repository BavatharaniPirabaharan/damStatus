import Link from "next/link"
import { changePassword } from "@/app/actions/auth"
import { ActionForm } from "@/components/action-form"
import { PageHeader } from "@/components/admin/page-header"
import { SubmitButton } from "@/components/form-bits"
import { requireProfile } from "@/lib/auth"
import { cardClass, hintClass, inputClass, labelClass } from "@/lib/ui"

export const metadata = { title: "My account" }

export default async function AccountPage() {
  const profile = await requireProfile()
  return (
    <>
      <PageHeader title="My account" />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className={cardClass}>
          <h2 className="mb-3 text-xl font-bold">Details</h2>
          <dl className="space-y-2">
            <div>
              <dt className="text-muted-foreground">Name</dt>
              <dd className="text-lg font-semibold">{profile.full_name}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="text-lg font-semibold">{profile.email}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Role</dt>
              <dd className="text-lg font-semibold">{profile.role === "super_admin" ? "Super admin" : "District admin"}</dd>
            </div>
          </dl>
          {profile.role === "super_admin" ? (
            <p className={hintClass}>
              Change your name or email on the{" "}
              <Link href="/admin/users" className="font-semibold text-primary hover:underline">
                Admins
              </Link>{" "}
              page.
            </p>
          ) : (
            <p className={hintClass}>To change your name or email, ask the super admin.</p>
          )}
        </section>

        <section className={cardClass}>
          <h2 className="mb-3 text-xl font-bold">Change password</h2>
          <ActionForm action={changePassword} resetOnSuccess className="space-y-4">
            <div>
              <label htmlFor="current" className={labelClass}>
                Current password
              </label>
              <input id="current" name="current" type="password" required autoComplete="current-password" className={inputClass} />
            </div>
            <div>
              <label htmlFor="password" className={labelClass}>
                New password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className={inputClass}
              />
              <p className={hintClass}>At least 8 characters.</p>
            </div>
            <div>
              <label htmlFor="confirm" className={labelClass}>
                Type the new password again
              </label>
              <input id="confirm" name="confirm" type="password" required autoComplete="new-password" className={inputClass} />
            </div>
            <SubmitButton pendingText="Saving…">Change password</SubmitButton>
          </ActionForm>
        </section>
      </div>
    </>
  )
}
