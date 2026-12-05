import { createClient } from "@supabase/supabase-js"

const [email, password, ...nameParts] = process.argv.slice(2)
const fullName = nameParts.join(" ") || "Super Admin"

if (!email || !password) {
  console.error('Usage: npm run create-super-admin -- you@example.com "a-strong-password" "Your Name"')
  process.exit(1)
}
if (password.length < 8) {
  console.error("Use a password of at least 8 characters.")
  process.exit(1)
}

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true })
if (error) {
  console.error(error.message)
  process.exit(1)
}

const { error: profileError } = await supabase
  .from("profiles")
  .insert({ id: data.user.id, full_name: fullName, email, role: "super_admin" })
if (profileError) {
  await supabase.auth.admin.deleteUser(data.user.id)
  console.error(profileError.message)
  process.exit(1)
}

console.log(`Super admin ${email} created. Sign in at /login.`)
