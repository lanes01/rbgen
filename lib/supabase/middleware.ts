import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const path = request.nextUrl.pathname
  const isAuthPage = path.startsWith('/auth')
  const isPublicPage = path === '/enquiry' || path === '/'
  // Reachable while logged in: a recovery session is active when setting a new
  // password, so it must not be bounced off /auth like the other auth pages.
  const isResetPassword = path === '/auth/reset-password'

  // Not logged in — only auth pages and the public enquiry form are allowed.
  if (!user && !isAuthPage && !isPublicPage) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth/login'
    return NextResponse.redirect(url)
  }

  // Logged in — route to the correct side based on role, and keep them out of auth pages.
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const role = profile?.role
    // admin and researcher both have staff (dashboard) access; admin sits above.
    const isStaff = role === 'researcher' || role === 'admin'

    if (isAuthPage && !isResetPassword) {
      const url = request.nextUrl.clone()
      url.pathname = isStaff ? '/dashboard' : '/portal'
      return NextResponse.redirect(url)
    }

    if (isStaff && path.startsWith('/portal')) {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard'
      return NextResponse.redirect(url)
    }

    if (!isStaff && path.startsWith('/dashboard')) {
      const url = request.nextUrl.clone()
      url.pathname = '/portal'
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}
