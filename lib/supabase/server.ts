import "server-only"
import { cookies } from "next/headers"
import { createServerClient } from "@supabase/ssr"
import { env } from "@/lib/env"

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(env.supabaseUrl(), env.supabasePublishableKey(), {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Server Components cannot set cookies; the proxy refreshes the session instead.
        }
      },
    },
  })
}
