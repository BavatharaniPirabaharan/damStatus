import { env } from "@/lib/env"
import { getI18n } from "@/lib/i18n/server"

export async function SetupNotice() {
  const { dict } = await getI18n()
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="space-y-2 rounded-2xl border-2 border-caution bg-caution-soft p-6">
        <h1 className="text-2xl font-bold">{dict.setupTitle}</h1>
        <p className="text-lg">{dict.setupText}</p>
        <p className="break-words text-sm text-muted-foreground">Missing settings: {env.missing().join(", ")}</p>
      </div>
    </div>
  )
}
