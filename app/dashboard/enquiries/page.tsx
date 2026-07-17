import { createClient } from '@/lib/supabase/server'
import { updateEnquiry, convertEnquiry } from './actions'
import { PACKAGE_LABELS } from '@/lib/email'

const STATUSES = ['new', 'contacted', 'converted', 'archived']

const STATUS_STYLES: Record<string, string> = {
  new: 'bg-rbgen-gold/20 text-rbgen-gold-bright',
  contacted: 'bg-blue-500/15 text-blue-300',
  converted: 'bg-green-600/15 text-green-300',
  archived: 'bg-rbgen-parchment/10 text-rbgen-parchment/50',
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default async function EnquiriesPage() {
  const supabase = await createClient()
  const { data: enquiries } = await supabase
    .from('enquiries')
    .select('*')
    .order('created_at', { ascending: false })

  const newCount = (enquiries ?? []).filter((e) => e.status === 'new').length

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-2xl text-rbgen-parchment">Enquiries</h1>
        {newCount > 0 && (
          <span className="text-xs uppercase tracking-wide bg-rbgen-gold/20 text-rbgen-gold-bright px-3 py-1 rounded-full">
            {newCount} new
          </span>
        )}
      </div>

      {!enquiries || enquiries.length === 0 ? (
        <div className="border border-dashed border-rbgen-gold/30 rounded-lg p-12 text-center">
          <p className="text-rbgen-parchment/60">No enquiries yet.</p>
          <p className="text-rbgen-parchment/40 text-sm mt-1">
            Submissions from the public form at <span className="text-rbgen-gold/70">/enquiry</span> will
            appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((e) => (
            <div
              key={e.id}
              className="border border-rbgen-gold/20 rounded-lg p-5 bg-rbgen-gold/[0.03]"
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <p className="text-rbgen-parchment font-medium text-lg">
                    {e.enquirer_name}
                    {e.is_gift && (
                      <span className="ml-2 text-xs align-middle bg-rbgen-rust/30 text-rbgen-parchment/80 px-2 py-0.5 rounded-full">
                        gift
                      </span>
                    )}
                  </p>
                  <p className="text-rbgen-parchment/60 text-sm">
                    <a href={`mailto:${e.email}`} className="text-rbgen-gold hover:text-rbgen-gold-bright">
                      {e.email}
                    </a>
                    {e.phone && <span> · {e.phone}</span>}
                  </p>
                  <p className="text-rbgen-parchment/40 text-xs mt-1">{formatDate(e.created_at)}</p>
                </div>
                <span
                  className={`text-xs uppercase tracking-wide px-3 py-1 rounded-full whitespace-nowrap ${
                    STATUS_STYLES[e.status] ?? STATUS_STYLES.new
                  }`}
                >
                  {e.status}
                </span>
              </div>

              <dl className="space-y-2 text-sm mb-4">
                <Detail label="Package">{PACKAGE_LABELS[e.preferred_package] ?? e.preferred_package}</Detail>
                <Detail label="Who to research">
                  <span className="whitespace-pre-wrap">{e.research_subject}</span>
                </Detail>
                {e.known_info && (
                  <Detail label="Already knows">
                    <span className="whitespace-pre-wrap">{e.known_info}</span>
                  </Detail>
                )}
              </dl>

              <form action={updateEnquiry.bind(null, e.id)} className="border-t border-rbgen-gold/15 pt-4 space-y-3">
                <div className="flex flex-wrap items-end gap-3">
                  <div>
                    <label className="block text-xs text-rbgen-parchment/60 mb-1">Status</label>
                    <select name="status" defaultValue={e.status} className="input !py-1.5 text-sm w-40">
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1 min-w-[12rem]">
                    <label className="block text-xs text-rbgen-parchment/60 mb-1">Notes</label>
                    <input
                      type="text"
                      name="researcher_notes"
                      defaultValue={e.researcher_notes ?? ''}
                      placeholder="Private notes…"
                      className="input !py-1.5 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-rbgen-gold hover:bg-rbgen-gold-bright text-rbgen-dark font-semibold px-4 py-1.5 rounded text-sm transition-colors"
                  >
                    Save
                  </button>
                </div>
              </form>

              {e.status !== 'converted' && (
                <form action={convertEnquiry.bind(null, e.id)} className="mt-3">
                  <button
                    type="submit"
                    className="text-sm border border-rbgen-gold/40 hover:border-rbgen-gold text-rbgen-gold-bright px-4 py-1.5 rounded transition-colors"
                  >
                    Convert to commission →
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="text-rbgen-parchment/50 min-w-[8rem] flex-shrink-0">{label}</dt>
      <dd className="text-rbgen-parchment/90">{children}</dd>
    </div>
  )
}
