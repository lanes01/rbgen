import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/app/auth/actions'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const [{ data: profile }, { count: newEnquiries }] = await Promise.all([
    supabase.from('profiles').select('full_name, role').eq('id', user!.id).single(),
    supabase.from('enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new'),
  ])

  return (
    <div className="min-h-screen bg-rbgen-dark">
      <header className="border-b border-rbgen-gold/20 px-6 py-4 flex items-center justify-between">
        <div>
          <Link href="/dashboard/commissions" className="font-serif text-xl text-rbgen-gold-bright">
            Root &amp; Branch Genealogy
          </Link>
          <p className="text-xs text-rbgen-parchment/50">Researcher Dashboard</p>
        </div>
        <div className="flex items-center gap-6">
          <nav className="flex items-center gap-5 text-sm">
            <Link href="/dashboard/commissions" className="text-rbgen-parchment/80 hover:text-rbgen-gold-bright transition-colors">
              Commissions
            </Link>
            <Link href="/dashboard/enquiries" className="text-rbgen-parchment/80 hover:text-rbgen-gold-bright transition-colors">
              Enquiries
              {!!newEnquiries && (
                <span className="ml-1.5 text-xs bg-rbgen-gold text-rbgen-dark font-semibold px-1.5 py-0.5 rounded-full">
                  {newEnquiries}
                </span>
              )}
            </Link>
          </nav>
          <div className="flex items-center gap-4 border-l border-rbgen-gold/20 pl-6">
            <Link href="/account" className="text-sm text-rbgen-parchment/70 flex items-center gap-2 hover:text-rbgen-gold-bright transition-colors">
              {profile?.full_name}
              {profile?.role === 'admin' && (
                <span className="text-[10px] uppercase tracking-wide bg-rbgen-rust/40 text-rbgen-parchment px-1.5 py-0.5 rounded">
                  Admin
                </span>
              )}
            </Link>
            <form action={logout}>
              <button className="text-sm text-rbgen-gold hover:text-rbgen-gold-bright transition-colors">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="p-6 max-w-5xl mx-auto">{children}</main>
    </div>
  )
}
