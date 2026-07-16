import Link from 'next/link'
import { submitEnquiry } from './actions'

export const metadata = {
  title: 'Request Research | Root & Branch Genealogy',
  description: 'Start your family history research with Root & Branch Genealogy.',
}

export default async function EnquiryPage({
  searchParams,
}: {
  searchParams: Promise<{ submitted?: string; error?: string }>
}) {
  const { submitted, error } = await searchParams

  if (submitted) {
    return (
      <Shell>
        <div className="text-center py-8">
          <div className="text-rbgen-gold-bright text-5xl mb-4">✓</div>
          <h1 className="font-serif text-3xl text-rbgen-parchment mb-3">Thank you</h1>
          <p className="text-rbgen-parchment/70 leading-relaxed">
            Your enquiry has been received. Marcia will be in touch personally to talk through
            your family history and how we can help.
          </p>
          <p className="text-rbgen-parchment/50 text-sm mt-3">
            Keep an eye on your inbox — a confirmation is on its way.
          </p>
          <Link
            href="/"
            className="inline-block mt-8 text-rbgen-gold hover:text-rbgen-gold-bright text-sm transition-colors"
          >
            ← Back to home
          </Link>
        </div>
      </Shell>
    )
  }

  return (
    <Shell>
      <h1 className="font-serif text-3xl text-rbgen-parchment mb-2">Request research</h1>
      <p className="text-rbgen-parchment/60 mb-8">
        Tell us a little about the family history you&apos;d like to explore. There&apos;s no
        obligation — Marcia will read your enquiry and reply personally.
      </p>

      {error && (
        <div className="mb-6 rounded border border-red-800 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <form action={submitEnquiry} className="space-y-5">
        <Field label="Your name" required>
          <input
            type="text"
            name="enquirer_name"
            required
            className="input"
            autoComplete="name"
          />
        </Field>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Email" required>
            <input type="email" name="email" required className="input" autoComplete="email" />
          </Field>
          <Field label="Phone" hint="optional">
            <input type="tel" name="phone" className="input" autoComplete="tel" />
          </Field>
        </div>

        <Field label="Who would you like researched?" required>
          <textarea
            name="research_subject"
            required
            rows={3}
            placeholder="e.g. My great-grandfather, William Hughes, born around 1890 in Merthyr Tydfil."
            className="input"
          />
        </Field>

        <Field label="What do you already know?" hint="names, dates, places, family stories — anything helps">
          <textarea
            name="known_info"
            rows={4}
            placeholder="Share any names, dates, locations or documents you already have."
            className="input"
          />
        </Field>

        <Field label="Which package interests you?">
          <select name="preferred_package" defaultValue="not_sure" className="input">
            <option value="3gen">3-generation — £75</option>
            <option value="6gen">6-generation — £145</option>
            <option value="extended">Extended — from £300</option>
            <option value="not_sure">Not sure yet</option>
          </select>
        </Field>

        <label className="flex items-center gap-3 text-sm text-rbgen-parchment/80">
          <input type="checkbox" name="is_gift" className="h-4 w-4 accent-rbgen-gold" />
          This is intended as a gift for someone
        </label>

        <button
          type="submit"
          className="w-full bg-rbgen-gold hover:bg-rbgen-gold-bright text-rbgen-dark font-semibold px-5 py-3 rounded transition-colors"
        >
          Send enquiry
        </button>

        <p className="text-xs text-rbgen-parchment/40 text-center">
          We&apos;ll only use your details to respond to this enquiry.
        </p>
      </form>
    </Shell>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-rbgen-dark px-4 py-12">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <Link href="/" className="font-serif text-2xl text-rbgen-gold-bright">
            Root &amp; Branch Genealogy
          </Link>
        </div>
        <div className="border border-rbgen-gold/20 rounded-xl p-6 sm:p-8 bg-rbgen-gold/[0.03]">
          {children}
        </div>
      </div>
    </div>
  )
}

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string
  hint?: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-sm text-rbgen-parchment/70 mb-1.5">
        {label}
        {required && <span className="text-rbgen-gold"> *</span>}
        {hint && <span className="text-rbgen-parchment/40 font-normal"> — {hint}</span>}
      </label>
      {children}
    </div>
  )
}
