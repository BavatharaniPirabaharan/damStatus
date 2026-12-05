export function SetupNotice() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="rounded-2xl border-2 border-caution bg-caution-soft p-6">
        <h1 className="mb-2 text-2xl font-bold">Database not connected yet</h1>
        <p className="text-lg">
          Copy <code>.env.example</code> to <code>.env.local</code>, fill in the Supabase details, then run{" "}
          <code>npm run db:migrate</code> and restart the site.
        </p>
      </div>
    </div>
  )
}
