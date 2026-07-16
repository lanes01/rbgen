import Link from 'next/link'
import { sendPasswordReset } from '../actions'

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string }>
}) {
  const { sent } = await searchParams

  return (
    <div className="min-h-screen flex items-center justify-center bg-rbgen-dark px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl text-rbgen-gold-bright">Root &amp; Branch Genealogy</h1>
          <p className="text-rbgen-parchment/60 text-sm mt-1 tracking-wide">RBGen Commission Portal</p>
        </div>

        <div className="bg-rbgen-dark border border-rbgen-gold/30 rounded-lg p-8 shadow-2xl">
          <h2 className="font-serif text-xl text-rbgen-parchment mb-6">Reset your password</h2>

          {sent ? (
            <>
              <p className="mb-4 text-sm text-rbgen-gold-bright bg-rbgen-gold/10 border border-rbgen-gold/30 rounded px-3 py-2">
                If an account exists for that email, we&apos;ve sent a link to reset your password.
                Check your inbox (and your spam folder).
              </p>
              <p className="text-center text-sm text-rbgen-parchment/60 mt-6">
                <Link href="/auth/login" className="text-rbgen-gold-bright hover:underline">
                  Back to sign in
                </Link>
              </p>
            </>
          ) : (
            <>
              <p className="text-sm text-rbgen-parchment/60 mb-6">
                Enter the email address for your account and we&apos;ll send you a link to set a new
                password.
              </p>
              <form action={sendPasswordReset} className="space-y-4">
                <div>
                  <label className="block text-sm text-rbgen-parchment/80 mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    required
                    autoComplete="email"
                    className="w-full bg-rbgen-dark border border-rbgen-gold/40 rounded px-3 py-2 text-rbgen-parchment focus:outline-none focus:border-rbgen-gold-bright"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-rbgen-gold hover:bg-rbgen-gold-bright text-rbgen-dark font-semibold py-2 rounded transition-colors"
                >
                  Send reset link
                </button>
              </form>

              <p className="text-center text-sm text-rbgen-parchment/60 mt-6">
                Remembered it?{' '}
                <Link href="/auth/login" className="text-rbgen-gold-bright hover:underline">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
