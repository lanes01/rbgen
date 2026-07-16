import { createClient } from '@/lib/supabase/server'
import { uploadFinalReport, deleteFinalReport } from '../actions'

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

  const { data: commission } = await supabase
    .from('commissions')
    .select('final_report_path, final_report_name, final_report_uploaded_at, status')
    .eq('id', id)
    .single()

  if (!commission) return null

  let signedUrl: string | null = null
  if (commission.final_report_path) {
    const { data } = await supabase.storage
      .from('report-exports')
      .createSignedUrl(commission.final_report_path, 3600)
    signedUrl = data?.signedUrl ?? null
  }

  const upload = uploadFinalReport.bind(null, id)
  const remove = deleteFinalReport.bind(null, id)

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <h2 className="text-rbgen-parchment font-medium mb-1">Final report</h2>
        <p className="text-rbgen-parchment/50 text-sm">
          Upload the finished report as a PDF or DOCX. The client can download it from their portal,
          and the commission is marked <span className="text-rbgen-gold-bright">delivered</span> (the
          balance becomes due 14 days later).
        </p>
      </div>

      {commission.final_report_path ? (
        <div className="border border-rbgen-gold/20 rounded-lg p-5 bg-rbgen-gold/[0.03]">
          <p className="text-xs uppercase tracking-wide text-green-300 mb-2">Delivered</p>
          <a
            href={signedUrl ?? '#'}
            target="_blank"
            rel="noreferrer"
            className="text-rbgen-gold-bright hover:underline font-medium break-all"
          >
            {commission.final_report_name ?? 'Report'}
          </a>
          {commission.final_report_uploaded_at && (
            <p className="text-rbgen-parchment/40 text-xs mt-1">
              Uploaded {formatDate(commission.final_report_uploaded_at)}
            </p>
          )}
          <form action={remove} className="mt-4">
            <button
              type="submit"
              className="text-xs text-red-400/70 hover:text-red-400 transition-colors"
            >
              Remove report
            </button>
          </form>
        </div>
      ) : (
        <p className="text-rbgen-parchment/50 text-sm">No report delivered yet.</p>
      )}

      <form action={upload} className="space-y-4" encType="multipart/form-data">
        <div>
          <label className="block text-sm text-rbgen-parchment/70 mb-1">
            {commission.final_report_path ? 'Replace report file' : 'Report file'} (PDF or DOCX)
          </label>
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
          {commission.final_report_path ? 'Upload new version' : 'Deliver report'}
        </button>
      </form>
    </div>
  )
}
