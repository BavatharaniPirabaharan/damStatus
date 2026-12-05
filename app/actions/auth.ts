"use server"

import { redirect } from "next/navigation"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { emailLayout, sendMail } from "@/lib/email"
import { env } from "@/lib/env"
import { requireProfile } from "@/lib/auth"

export type FormState = { error?: string; message?: string }

const PASSWORD_MIN = 8

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase()
  const password = String(formData.get("password") ?? "")
  if (!email || !password) return { error: "Enter your email and password." }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error || !data.user) return { error: "That email and password do not match." }

  const { data: profile } = await createAdminClient()
    .from("profiles")
    .select("is_active")
    .eq("id", data.user.id)
    .maybeSingle()
  if (!profile || !profile.is_active) {
    await supabase.auth.signOut()
    return { error: "This account is disabled. Please contact the super admin." }
  }
  redirect("/admin")
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = z.string().trim().toLowerCase().email().safeParse(formData.get("email"))
  const done = { message: "If an account exists for that email, a reset link is on its way. Check your inbox." }
  if (!email.success) return { error: "Enter a valid email address." }

  const admin = createAdminClient()
  const { data: profile } = await admin.from("profiles").select("is_active").eq("email", email.data).maybeSingle()
  if (!profile?.is_active) return done

  const { data, error } = await admin.auth.admin.generateLink({ type: "recovery", email: email.data })
  if (error || !data.properties?.hashed_token) return done

  const url = `${env.siteUrl()}/auth/confirm?token_hash=${data.properties.hashed_token}&type=recovery`
  const { html, text } = emailLayout({
    heading: "Reset your password",
    paragraphs: [
      "Someone asked to reset the password for your Dam Status staff account.",
      "If it was you, click the button below. The link works once and expires soon. If it was not you, ignore this email.",
    ],
    button: { label: "Choose a new password", url },
  })
  const sent = await sendMail({ to: email.data, subject: "Reset your Dam Status password", html, text })
  if (!sent) return { error: "Email is not set up on this server yet, so the reset link could not be sent. Ask the super admin to reset your password." }
  return done
}

export async function verifyRecovery(formData: FormData) {
  const tokenHash = String(formData.get("token_hash") ?? "")
  if (!tokenHash) redirect("/auth/confirm?error=1")
  const supabase = await createClient()
  const { error } = await supabase.auth.verifyOtp({ type: "recovery", token_hash: tokenHash })
  if (error) redirect("/auth/confirm?error=1")
  redirect("/reset-password")
}

const passwordSchema = z
  .object({
    password: z.string().min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters.`),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "The two passwords do not match.", path: ["confirm"] })

export async function setNewPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = passwordSchema.safeParse({ password: formData.get("password"), confirm: formData.get("confirm") })
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "Your reset link has expired. Please ask for a new one." }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password })
  if (error) return { error: error.message }
  redirect("/admin")
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const profile = await requireProfile()
  const current = String(formData.get("current") ?? "")
  const parsed = passwordSchema.safeParse({ password: formData.get("password"), confirm: formData.get("confirm") })
  if (!current) return { error: "Enter your current password." }
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const supabase = await createClient()
  const { error: checkError } = await supabase.auth.signInWithPassword({ email: profile.email, password: current })
  if (checkError) return { error: "Your current password is not correct." }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password })
  if (error) return { error: error.message }
  return { message: "Your password has been changed." }
}
