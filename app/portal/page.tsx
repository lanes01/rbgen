import { createClient } from '@/lib/supabase/server'

const PACKAGE_LABELS: Record<string, string> = {
  '3gen': '3-generation research',
  '6gen': '6-generation research',
  extended: 'Extended research',
  custom: 'Bespoke research',
}

// Client-facing status: a friendly label + a one-line description of where
// things stand. The internal status values come from the commissions table.
const STATUS: Record<string, { label: string; note: string }> = {
  enquiry: { label: 'Enquiry received', note: 'We’re reviewing your enquiry and will be in touch.' },
  quoted: { label: 'Quote provided', note: 'We’ve sent you a quote for your research.' },
  deposit_pending: { label: 'Awaiting deposit', note: 'Your research begins once the deposit is received.' },
  active: { label: 'Research underway', note: 'Marcia is actively researching your family history.' },
  report_writing: { label: 'Writing your report', note: 'Research is complete and your report is being written.' },
  delivered: { label: 'Report delivered', note: 'Your finished report is ready to download below.' },
  closed: { label: 'Complete', note: 'This commission is complete. Thank you.' },
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

function formatMoney(n: number) {
  return `£${n.toFixed(2)}`
}

export default async function PortalPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: commissions } = await supabase
    .from('commissions')
    .select(
      'id, status, package_type, agreed_price, deposit_amount, balance_due_date, balance_paid, report_deliverables(id, file_path, file_name, uploaded_at)'
    )
    .eq('client_id', user!.id)
    .order('created_at', { ascending: false })

  // Sign short-lived download URLs for each delivered file (RLS restricts this
  // to the client's own commissions).
  const withReports = await Promise.all(
    (commissions ?? []).map(async (c) => {
      const files = await Promise.all(
        ((c.report_deliverables as { id: string; file_path: string; file_name: string; uploaded_at: string }[]) ?? [])
          .sort((a, b) => (a.uploaded_at < b.uploaded_at ? 1 : -1))
          .map(async (d) => {
            const { data } = await supabase.storage.from('report-exports').createSignedUrl(d.file_path, 3600)
            return { ...d, signedUrl: data?.signedUrl ?? null }
          })
      )
      return { ...c, files }
    })
  )

  return (
    <div>
      <h1 className="font-serif text-2xl text-rbgen-parchment mb-6">Your Commission</h1>

      {withReports.length === 0 ? (
        <div className="border border-dashed border-rbgen-gold/30 rounded-lg p-12 text-center">
          <p className="text-rbgen-parchment/60">No active commission yet.</p>
          <p className="text-rbgen-parchment/40 text-sm mt-1">
            Once your enquiry is reviewed, your research progress will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {withReports.map((c) => {
            const status = STATUS[c.status] ?? { label: c.status, note: '' }
            const balanceDue =
              c.status === 'delivered' && !c.balance_paid && c.agreed_price != null
                ? (c.agreed_price ?? 0) - (c.deposit_amount ?? 0)
                : null
            return (
              <div key={c.id} className="border border-rbgen-gold/20 rounded-lg p-6 bg-rbgen-gold/[0.03]">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <p className="text-rbgen-parchment font-medium text-lg">
                      {PACKAGE_LABELS[c.package_type] ?? c.package_type}
                    </p>
                    <p className="text-rbgen-parchment/60 text-sm mt-1">{status.note}</p>
                  </div>
                  <span className="text-xs uppercase tracking-wide bg-rbgen-gold/10 text-rbgen-gold-bright px-3 py-1 rounded-full whitespace-nowrap">
                    {status.label}
                  </span>
                </div>

                {balanceDue != null && balanceDue > 0 && (
                  <div className="border-t border-rbgen-gold/15 pt-4 mb-4">
                    <div className="rounded-lg border border-rbgen-gold/40 bg-rbgen-gold/10 px-4 py-3">
                      <p className="text-rbgen-gold-bright font-medium text-sm">
                        Balance due: {formatMoney(balanceDue)}
                      </p>
                      <p className="text-rbgen-parchment/70 text-sm mt-1">
                        Your report is ready to download below. The remaining balance is now due
                        {c.balance_due_date ? ` by ${formatDate(c.balance_due_date)}` : ''}. Please
                        arrange payment as agreed with Root &amp; Branch Genealogy.
                      </p>
                    </div>
                  </div>
                )}

                {c.files.length > 0 && (
                  <div className="border-t border-rbgen-gold/15 pt-4">
                    <p className="text-sm text-rbgen-parchment/70 mb-2">
                      Your {c.files.length === 1 ? 'report' : 'files'}
                    </p>
                    <div className="space-y-2">
                      {c.files.map((f) => (
                        <div key={f.id} className="flex items-center justify-between gap-3">
                          <a
                            href={f.signedUrl ?? '#'}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 bg-rbgen-gold hover:bg-rbgen-gold-bright text-rbgen-dark font-semibold px-4 py-2 rounded text-sm transition-colors"
                          >
                            ↓ Download {f.file_name}
                          </a>
                          <span className="text-rbgen-parchment/40 text-xs whitespace-nowrap">
                            {formatDate(f.uploaded_at)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
