import { createClient } from '@/lib/supabase/server'
import { addDeliverable, deleteDeliverable } from '../actions'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: deliverables } = await supabase
    .from('report_deliverables')
    .select('id, file_path, file_name, uploaded_at')
    .eq('commission_id', id)
    .order('uploaded_at', { ascending: false })

  const withUrls = await Promise.all(
    (deliverables ?? []).map(async (d) => {
      const { data } = await supabase.storage.from('report-exports').createSignedUrl(d.file_path, 3600)
      return { ...d, signedUrl: data?.signedUrl ?? null }
    })
  )

  const add = addDeliverable.bind(null, id)
  const remove = deleteDeliverable.bind(null, id)

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <h2 className="text-rbgen-parchment font-medium mb-1">Report &amp; deliverables</h2>
        <p className="text-rbgen-parchment/50 text-sm">
          Upload the finished report and any extras (tree chart, GEDCOM export, photos as PDF…) as
          PDF or DOCX. Everything here is downloadable by the client in their portal. Adding the
          first file marks the commission <span className="text-rbgen-gold-bright">delivered</span>{' '}
          (the balance becomes due 14 days later).
        </p>
      </div>

      <div>
        <p className="text-xs uppercase tracking-wide text-rbgen-parchment/50 mb-2">
          Delivered files ({withUrls.length})
        </p>
        {withUrls.length === 0 ? (
          <p className="text-rbgen-parchment/50 text-sm">Nothing delivered yet.</p>
        ) : (
          <div className="space-y-2">
            {withUrls.map((d) => (
              <div
                key={d.id}
                className="border border-rbgen-gold/20 rounded-lg p-3 bg-rbgen-gold/[0.03] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <a
                    href={d.signedUrl ?? '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="text-rbgen-gold-bright hover:underline truncate block"
                  >
                    {d.file_name}
                  </a>
                  <p className="text-rbgen-parchment/40 text-xs">Uploaded {formatDate(d.uploaded_at)}</p>
                </div>
                <form action={remove.bind(null, d.id)}>
                  <button type="submit" className="text-xs text-red-400/70 hover:text-red-400 flex-shrink-0">
                    Remove
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </div>

      <form action={add} className="space-y-4 border-t border-rbgen-gold/15 pt-6" encType="multipart/form-data">
        <div>
          <label className="block text-sm text-rbgen-parchment/70 mb-1">Add a file (PDF or DOCX)</label>
          <input
            type="file"
            name="report"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            required
            className="w-full text-rbgen-parchment/70 text-sm"
          />
        </div>
        <button
          type="submit"
          className="bg-rbgen-gold hover:bg-rbgen-gold-bright text-rbgen-dark font-semibold px-5 py-2 rounded transition-colors"
        >
          Upload &amp; deliver
        </button>
      </form>
    </div>
  )
}
