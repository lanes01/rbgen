import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { changePassword } from './actions'

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ updated?: string; error?: string }>
}) {
  const { updated, error } = await searchParams
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user!.id)
    .single()

  const isStaff = profile?.role === 'researcher' || profile?.role === 'admin'
  const backHref = isStaff ? '/dashboard/commissions' : '/portal'

  return (
    <div className="min-h-screen bg-rbgen-dark px-4 py-12">
      <div className="max-w-md mx-auto">
        <Link href={backHref} className="text-sm text-rbgen-gold hover:text-rbgen-gold-bright">
          ← Back
        </Link>

        <h1 className="font-serif text-2xl text-rbgen-parchment mt-3 mb-1">Account</h1>
        <p className="text-rbgen-parchment/50 text-sm mb-6">
          {profile?.full_name} · {user?.email}
        </p>

        <div className="border border-rbgen-gold/20 rounded-lg p-6 bg-rbgen-gold/[0.03]">
          <h2 className="text-rbgen-parchment font-medium mb-4">Change password</h2>

          {updated && (
            <p className="mb-4 text-sm text-rbgen-gold-bright bg-rbgen-gold/10 border border-rbgen-gold/30 rounded px-3 py-2">
              Your password has been updated.
            </p>
          )}
          {error && (
            <p className="mb-4 text-sm text-rbgen-parchment bg-rbgen-rust/30 border border-rbgen-rust rounded px-3 py-2">
              {error}
            </p>
          )}

          <form action={changePassword} className="space-y-4">
            <div>
              <label className="block text-sm text-rbgen-parchment/80 mb-1">New password</label>
              <input
                type="password"
                name="password"
                required
                minLength={6}
                autoComplete="new-password"
                className="input"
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
                className="input"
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
