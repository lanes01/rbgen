'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function changePassword(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const password = formData.get('password') as string
  const confirm = formData.get('confirm_password') as string

  if (!password || password.length < 6) {
    redirect('/account?error=' + encodeURIComponent('Password must be at least 6 characters.'))
  }
  if (password !== confirm) {
    redirect('/account?error=' + encodeURIComponent('Passwords do not match.'))
  }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    redirect('/account?error=' + encodeURIComponent(error.message))
  }

  redirect('/account?updated=1')
}
