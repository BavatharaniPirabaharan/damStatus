import Link from "next/link"
import { verifyRecovery } from "@/app/actions/auth"
import { SubmitButton } from "@/components/form-bits"

export default async function ConfirmRecoveryPage({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; error?: string }>
}) {
  const { token_hash: tokenHash, error } = await searchParams

  if (error || !tokenHash) {
    return (
      <>
        <h1 className="mb-2 text-2xl font-bold text-primary-deep">This link has expired</h1>
        <p className="mb-6">Reset links work once and only for a short time. Please ask for a new one.</p>
        <Link href="/forgot-password" className="font-semibold text-primary hover:underline">
          Send a new reset link
        </Link>
      </>
    )
  }

  return (
    <>
      <h1 className="mb-2 text-2xl font-bold text-primary-deep">Reset your password</h1>
      <p className="mb-6">Click the button to continue and choose a new password.</p>
      <form action={verifyRecovery}>
        <input type="hidden" name="token_hash" value={tokenHash} />
        <SubmitButton size="lg" className="w-full" pendingText="Checking…">
          Continue
        </SubmitButton>
      </form>
    </>
  )
}
