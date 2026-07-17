'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

const STATUSES = ['new', 'contacted', 'converted', 'archived']

export async function updateEnquiry(enquiryId: string, formData: FormData) {
  const supabase = await createClient()

  const status = formData.get('status') as string
  const notes = (formData.get('researcher_notes') as string)?.trim() || null

  await supabase
    .from('enquiries')
    .update({
      status: STATUSES.includes(status) ? status : 'new',
      researcher_notes: notes,
    })
    .eq('id', enquiryId)

  revalidatePath('/dashboard/enquiries')
}

// Ensure the caller is staff before doing anything with the service-role client.
async function requireStaff() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')
  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (!me || (me.role !== 'researcher' && me.role !== 'admin')) {
    throw new Error('Not authorised')
  }
  return user
}

// Turn a lead into a real commission: find-or-create the client account, create
// the commission pre-filled from the enquiry, and mark the enquiry converted.
export async function convertEnquiry(enquiryId: string) {
  const staff = await requireStaff()
  const admin = createAdminClient()

  const { data: enq } = await admin.from('enquiries').select('*').eq('id', enquiryId).single()
  if (!enq) throw new Error('Enquiry not found')

  // Find an existing client account for this email, else create one. We use
  // createUser (email_confirm) rather than an invite email so this never
  // depends on email delivery being set up — the client sets their password via
  // "Forgot password" (or an invite once email/SMTP is configured).
  let clientId: string
  const { data: existing } = await admin
    .from('profiles')
    .select('id')
    .eq('email', enq.email)
    .maybeSingle()

  if (existing) {
    clientId = existing.id
  } else {
    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email: enq.email,
      email_confirm: true,
      user_metadata: { full_name: enq.enquirer_name },
    })
    if (createErr || !created?.user) {
      throw new Error(createErr?.message || 'Could not create the client account')
    }
    clientId = created.user.id
  }

  const packageType =
    enq.preferred_package === 'not_sure' ? 'custom' : enq.preferred_package

  const brief = [
    `Who to research: ${enq.research_subject}`,
    enq.known_info ? `Already knows: ${enq.known_info}` : null,
    enq.is_gift ? 'This is intended as a gift.' : null,
    `Preferred package (from enquiry): ${enq.preferred_package}`,
  ]
    .filter(Boolean)
    .join('\n\n')

  const { data: commission, error: commErr } = await admin
    .from('commissions')
    .insert({
      client_id: clientId,
      package_type: packageType,
      brief_text: brief,
    })
    .select('id')
    .single()
  if (commErr) throw new Error(commErr.message)

  await admin.from('enquiries').update({ status: 'converted' }).eq('id', enquiryId)

  void staff
  revalidatePath('/dashboard/enquiries')
  redirect(`/dashboard/commissions/${commission.id}`)
}
