import { Resend } from 'resend'

// Thin Resend wrapper. Server-side only.
//
// Degrades gracefully: if RESEND_API_KEY is not set (e.g. before Marcia's
// Resend account is wired up), sendEmail logs and resolves without throwing so
// that the calling flow — an enquiry submission, a report delivery — still
// succeeds. Email is a side effect, never a blocker.

const FROM = process.env.EMAIL_FROM || 'Root & Branch Genealogy <onboarding@resend.dev>'

type SendArgs = {
  to: string | string[]
  subject: string
  html: string
  replyTo?: string
}

export async function sendEmail({ to, subject, html, replyTo }: SendArgs): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.warn(`[email] RESEND_API_KEY not set — skipping email "${subject}" to ${to}`)
    return false
  }

  try {
    const resend = new Resend(apiKey)
    const { error } = await resend.emails.send({
      from: FROM,
      to,
      subject,
      html,
      replyTo,
    })
    if (error) {
      console.error('[email] Resend returned an error:', error)
      return false
    }
    return true
  } catch (err) {
    console.error('[email] Failed to send:', err)
    return false
  }
}

// Wrap body content in a simple branded shell (inline styles — email clients
// ignore <style>/external CSS).
export function emailShell(bodyHtml: string): string {
  return `
  <div style="font-family: Georgia, 'Times New Roman', serif; background:#0e0b06; padding:32px; color:#f9f4e8;">
    <div style="max-width:560px; margin:0 auto; background:#17120a; border:1px solid rgba(201,148,42,0.25); border-radius:12px; overflow:hidden;">
      <div style="padding:24px 28px; border-bottom:1px solid rgba(201,148,42,0.25);">
        <div style="font-size:20px; color:#e8b84b; font-weight:600;">Root &amp; Branch Genealogy</div>
        <div style="font-size:12px; color:rgba(249,244,232,0.5);">Professional family history research</div>
      </div>
      <div style="padding:28px; font-size:15px; line-height:1.6; color:#f9f4e8;">
        ${bodyHtml}
      </div>
    </div>
  </div>`
}

export const PACKAGE_LABELS: Record<string, string> = {
  '3gen': '3-generation (£75)',
  '6gen': '6-generation (£145)',
  extended: 'Extended (from £300)',
  not_sure: 'Not sure yet',
}
