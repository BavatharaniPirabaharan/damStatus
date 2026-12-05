import { createInterface } from "node:readline"
import { createClient } from "@supabase/supabase-js"

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true })
    let muted = false
    rl._writeToOutput = (s) => {
      if (!muted) rl.output.write(s)
    }
    rl.question(question, (answer) => {
      rl.close()
      if (hidden) process.stdout.write("\n")
      resolve(hidden ? answer : answer.trim())
    })
    muted = hidden
  })
}

async function askPassword() {
  for (;;) {
    const first = await ask("Password (at least 8 characters, hidden as you type): ", { hidden: true })
    if (first.length < 8) {
      console.log("Too short, try again.")
      continue
    }
    if ((await ask("Type it again: ", { hidden: true })) === first) return first
    console.log("They did not match, try again.")
  }
}

const [argEmail, argPassword, ...nameParts] = process.argv.slice(2)
const fullName = nameParts.join(" ") || (await ask("Your full name: ")) || "Super Admin"
let email = argEmail
while (!email || !/^\S+@\S+\.\S+$/.test(email)) email = await ask("Your email: ")
const password = argPassword && argPassword.length >= 8 ? argPassword : await askPassword()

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
