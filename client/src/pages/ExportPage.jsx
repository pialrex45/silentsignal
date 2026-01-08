import { useState } from 'react'
import { apiFetch } from '../lib/api'

export function ExportPage() {
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState('')

  async function handleDownload() {
    setDownloading(true)
    setError('')
    try {
      const response = await fetch('/api/export/week.csv', {
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Failed to download CSV')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `silentsignal-week-${Date.now()}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      setError(err.message || 'Failed to download CSV')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <section className="mx-auto mt-10 max-w-2xl">
      <div className="rounded-3xl bg-white/5 p-8 ring-1 ring-white/10">
        <h2 className="text-2xl font-semibold tracking-tight">Export Data</h2>
        <p className="mt-1 text-sm text-white/70">Download your last 7 days summary</p>

        {error && (
          <div className="mt-4 rounded-2xl bg-rose-500/10 p-3 text-sm text-rose-200 ring-1 ring-rose-500/20">
            {error}
          </div>
        )}

        <div className="mt-8">
          <div className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
            <div className="text-sm text-white/70">
              The CSV file will include:
            </div>
            <ul className="mt-3 space-y-2 text-sm text-white/60">
              <li>• Check-ins from the last 7 days</li>
              <li>• Signals sent and received</li>
              <li>• Alerts and notifications</li>
              <li>• Summary statistics</li>
            </ul>
          </div>

          <button
            onClick={handleDownload}
            disabled={downloading}
            className="mt-6 w-full rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100 disabled:opacity-60"
          >
            {downloading ? 'Downloading...' : 'Download CSV'}
          </button>
        </div>
      </div>
    </section>
  )
}
