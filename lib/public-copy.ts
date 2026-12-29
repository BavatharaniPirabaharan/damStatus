import "server-only"
import { revalidatePath, unstable_cache, updateTag } from "next/cache"
import { PUBLIC_COPY_SECONDS } from "@/lib/config"

const TAG = "public-data"

// Next.js may hand out an expired copy while it fetches a new one. Water levels must not be old, so check the age too.
export async function fromPublicCopy<T>(key: string[], load: () => Promise<T>): Promise<T> {
  const copy = await unstable_cache(async () => ({ at: Date.now(), data: await load() }), key, {
    tags: [TAG],
    revalidate: PUBLIC_COPY_SECONDS,
  })()
  return Date.now() - copy.at <= PUBLIC_COPY_SECONDS * 1000 ? copy.data : load()
}

export function refreshSite() {
  updateTag(TAG)
  revalidatePath("/", "layout")
}
