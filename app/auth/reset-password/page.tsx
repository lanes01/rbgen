import { updatePassword } from '../actions'

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <div className="min-h-screen flex items-center justify-center bg-rbgen-dark px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl text-rbgen-gold-bright">Root &amp; Branch Genealogy</h1>
          <p className="text-rbgen-parchment/60 text-sm mt-1 tracking-wide">RBGen Commission Portal</p>
        </div>

        <div className="bg-rbgen-dark border border-rbgen-gold/30 rounded-lg p-8 shadow-2xl">
          <h2 className="font-serif text-xl text-rbgen-parchment mb-6">Choose a new password</h2>

          {error && (
            <p className="mb-4 text-sm text-rbgen-parchment bg-rbgen-rust/30 border border-rbgen-rust rounded px-3 py-2">
              {error}
            </p>
          )}

          <form action={updatePassword} className="space-y-4">
            <div>
              <label className="block text-sm text-rbgen-parchment/80 mb-1">New password</label>
              <input
                type="password"
                name="password"
                required
                minLength={6}
                autoComplete="new-password"
                className="w-full bg-rbgen-dark border border-rbgen-gold/40 rounded px-3 py-2 text-rbgen-parchment focus:outline-none focus:border-rbgen-gold-bright"
              />
            </div>
            <div>
              <label className="block text-sm text-rbgen-parchment/80 mb-1">Confirm new password</label>
              <input
                type="password"
                name="confirm_password"
                required
                minLength={6}
                autoComplete="new-password"
                className="w-full bg-rbgen-dark border border-rbgen-gold/40 rounded px-3 py-2 text-rbgen-parchment focus:outline-none focus:border-rbgen-gold-bright"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-rbgen-gold hover:bg-rbgen-gold-bright text-rbgen-dark font-semibold py-2 rounded transition-colors"
            >
              Update password
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
