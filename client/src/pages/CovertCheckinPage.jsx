import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSafeMode } from '../lib/useSafeMode'
import { apiFetch } from '../lib/api'

export function CovertCheckinPage() {
  const navigate = useNavigate()
  const { text } = useSafeMode()
  const [selected, setSelected] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const options = [
    { value: 'green', label: text.safe, color: 'emerald', icon: '🟢' },
    { value: 'yellow', label: text.caution, color: 'amber', icon: '🟡' },
    { value: 'red', label: text.unsafe, color: 'rose', icon: '🔴' },
  ]

  async function handleSubmit() {
    if (!selected) {
      setError('Please select a status')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await apiFetch('/alerts/checkin', {
        method: 'POST',
        body: JSON.stringify({
          severity: selected,
          title: `${text.checkin} - ${options.find((o) => o.value === selected)?.label}`,
          message: `Covert ${text.checkin} recorded`,
        }),
      })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || 'Failed to submit check-in')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto mt-10 max-w-2xl">
      <div className="rounded-3xl bg-white/5 p-8 ring-1 ring-white/10">
        <h2 className="text-2xl font-semibold tracking-tight">Covert {text.checkin}</h2>
        <p className="mt-1 text-sm text-white/70">Select your current {text.safety} status</p>

        {error && (
          <div className="mt-4 rounded-2xl bg-rose-500/10 p-3 text-sm text-rose-200 ring-1 ring-rose-500/20">
            {error}
          </div>
        )}

        <div className="mt-8 space-y-4">
          {options.map((option) => (
            <button
              key={option.value}
              onClick={() => {
                setSelected(option.value)
                setError('')
              }}
              className={`w-full rounded-2xl p-6 ring-2 transition-all ${
                selected === option.value
                  ? `bg-${option.color}-500/20 ring-${option.color}-400/50`
                  : 'bg-white/5 ring-white/10 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="text-4xl">{option.icon}</div>
                <div className="flex-1 text-left">
                  <div className="text-lg font-semibold text-white">{option.label}</div>
                  <div className="mt-1 text-sm text-white/60">
                    {option.value === 'green'
                      ? 'All is well'
                      : option.value === 'yellow'
                        ? 'Needs monitoring'
                        : 'Immediate attention needed'}
                  </div>
                </div>
                {selected === option.value && (
                  <div className="text-2xl">✓</div>
                )}
              </div>
            </button>
          ))}
        </div>

        <div className="mt-8 flex gap-3">
          <button
            onClick={handleSubmit}
            disabled={!selected || submitting}
            className="flex-1 rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100 disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Submit'}
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="rounded-full bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15"
          >
            Cancel
          </button>
        </div>
      </div>
    </section>
  )
}
