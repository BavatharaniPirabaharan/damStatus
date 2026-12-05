import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { LoginForm } from "./login-form"
import { getSessionProfile } from "@/lib/auth"
import { env } from "@/lib/env"
import { SetupNotice } from "@/components/setup-notice"

export const metadata: Metadata = { title: "Staff login" }

export default async function LoginPage() {
  if (!env.isConfigured()) return <SetupNotice />
  if (await getSessionProfile()) redirect("/admin")
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold text-primary-deep">Staff login</h1>
      <p className="mb-6 text-muted-foreground">For district admins and the super admin.</p>
      <LoginForm />
    </>
  )
}
