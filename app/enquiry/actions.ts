'use server'

import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendEmail, emailShell, PACKAGE_LABELS } from '@/lib/email'

const PACKAGES = ['3gen', '6gen', 'extended', 'not_sure']

export async function submitEnquiry(formData: FormData) {
  const enquirerName = (formData.get('enquirer_name') as string)?.trim()
  const email = (formData.get('email') as string)?.trim()
  const phone = (formData.get('phone') as string)?.trim() || null
  const researchSubject = (formData.get('research_subject') as string)?.trim()
  const knownInfo = (formData.get('known_info') as string)?.trim() || null
  const preferredPackageRaw = (formData.get('preferred_package') as string) || 'not_sure'
  const preferredPackage = PACKAGES.includes(preferredPackageRaw) ? preferredPackageRaw : 'not_sure'
  const isGift = formData.get('is_gift') === 'on'

  // Minimal server-side validation — the required fields.
  if (!enquirerName || !email || !researchSubject) {
    redirect('/enquiry?error=' + encodeURIComponent('Please fill in your name, email, and who you would like researched.'))
  }

  // Insert via the service-role client: the enquirer is not logged in, and we
  // deliberately do not expose a public INSERT policy on the table.
  const admin = createAdminClient()
  const { error } = await admin.from('enquiries').insert({
    enquirer_name: enquirerName,
    email,
    phone,
    research_subject: researchSubject,
    known_info: knownInfo,
    preferred_package: preferredPackage,
    is_gift: isGift,
  })

  if (error) {
    console.error('[enquiry] insert failed:', error.message)
    redirect('/enquiry?error=' + encodeURIComponent('Something went wrong saving your enquiry. Please try again.'))
  }

  // Fire both emails. Neither is allowed to block or fail the submission.
  const packageLabel = PACKAGE_LABELS[preferredPackage] ?? preferredPackage
  await Promise.allSettled([
    notifyResearcher({ enquirerName, email, phone, researchSubject, knownInfo, packageLabel, isGift }),
    confirmEnquirer({ enquirerName, email }),
  ])

  redirect('/enquiry?submitted=1')
}

async function notifyResearcher(d: {
  enquirerName: string
  email: string
  phone: string | null
  researchSubject: string
  knownInfo: string | null
  packageLabel: string
  isGift: boolean
}) {
  const to = process.env.RESEARCHER_EMAIL
  if (!to) {
    console.warn('[enquiry] RESEARCHER_EMAIL not set — skipping researcher notification')
    return
  }

  const row = (label: string, value: string) =>
    `<p style="margin:0 0 10px;"><strong style="color:#e8b84b;">${label}:</strong> ${value}</p>`

  const body = `
    <p style="margin:0 0 16px;">A new enquiry has come in through the website.</p>
    ${row('Name', escapeHtml(d.enquirerName))}
    ${row('Email', escapeHtml(d.email))}
    ${d.phone ? row('Phone', escapeHtml(d.phone)) : ''}
    ${row('Package', escapeHtml(d.packageLabel))}
    ${row('Gift?', d.isGift ? 'Yes' : 'No')}
    ${row('Who to research', escapeHtml(d.researchSubject).replace(/\n/g, '<br>'))}
    ${d.knownInfo ? row('What they already know', escapeHtml(d.knownInfo).replace(/\n/g, '<br>')) : ''}
    <p style="margin:20px 0 0; font-size:13px; color:rgba(249,244,232,0.6);">
      It's waiting for you under <strong>Enquiries</strong> in the dashboard.
    </p>`

  await sendEmail({
    to,
    subject: `New enquiry — ${d.enquirerName}`,
    html: emailShell(body),
    replyTo: d.email,
  })
}

async function confirmEnquirer(d: { enquirerName: string; email: string }) {
  const firstName = d.enquirerName.split(' ')[0] || 'there'
  const body = `
    <p style="margin:0 0 16px;">Dear ${escapeHtml(firstName)},</p>
    <p style="margin:0 0 16px;">
      Thank you for your enquiry with Root &amp; Branch Genealogy. We've received your request
      and Marcia will be in touch personally to discuss your family history and how we can help.
    </p>
    <p style="margin:0 0 16px;">
      There's nothing you need to do in the meantime — we'll reply to this email address shortly.
    </p>
    <p style="margin:24px 0 0;">Warm regards,<br>Marcia<br>
      <span style="color:rgba(249,244,232,0.6); font-size:13px;">Root &amp; Branch Genealogy</span>
    </p>`

  await sendEmail({
    to: d.email,
    subject: 'We’ve received your enquiry — Root & Branch Genealogy',
    html: emailShell(body),
  })
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
