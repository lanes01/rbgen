'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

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
