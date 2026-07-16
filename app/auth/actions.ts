'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function login(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    redirect(`/auth/login?error=${encodeURIComponent(error.message)}`)
  }

  redirect('/dashboard')
}

export async function register(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = formData.get('full_name') as string

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  })

  if (error) {
    redirect(`/auth/register?error=${encodeURIComponent(error.message)}`)
  }

  redirect('/auth/login?registered=true')
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/auth/login')
}

// ── Password reset ───────────────────────────────────────────────────────────
// Step 1: user enters their email; Supabase sends a recovery link. The link
// lands on /auth/callback, which exchanges the code for a session and forwards
// to /auth/reset-password. We always report success so we don't leak which
// emails have accounts.
export async function sendPasswordReset(formData: FormData) {
  const supabase = await createClient()
  const email = (formData.get('email') as string)?.trim()

  if (email) {
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/auth/reset-password`,
    })
  }

  redirect('/auth/forgot-password?sent=1')
}

// Step 2: the recovery session is active; set the new password.
export async function updatePassword(formData: FormData) {
  const supabase = await createClient()

  const password = formData.get('password') as string
  const confirm = formData.get('confirm_password') as string

  if (!password || password.length < 6) {
    redirect('/auth/reset-password?error=' + encodeURIComponent('Password must be at least 6 characters.'))
  }
  if (password !== confirm) {
    redirect('/auth/reset-password?error=' + encodeURIComponent('Passwords do not match.'))
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect('/auth/login?error=' + encodeURIComponent('Your reset link has expired. Please request a new one.'))
  }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    redirect('/auth/reset-password?error=' + encodeURIComponent(error.message))
  }

  // Session is still valid; middleware will route to the correct area by role.
  redirect('/dashboard')
}
