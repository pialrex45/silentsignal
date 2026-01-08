import { useEffect, useState } from 'react'
import { useSafeMode } from '../lib/useSafeMode'
import { apiFetch } from '../lib/api'
import { SignalCard } from '../components/SignalCard'

// Demo signals for showcase
const demoSignals = [
  {
    id: 'demo-1',
    signal_type: 'look',
    sender_name: 'Alex Chen',
    sender_email: 'alex@example.com',
    created_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    is_read: false,
    signal_data: {
      colors: ['#8b5cf6', '#ec4899', '#f59e0b'],
      pattern: 'pulse',
      message: 'Thinking of you 💜'
    }
  },
  {
    id: 'demo-2',
    signal_type: 'sound',
    sender_name: 'Jordan Lee',
    sender_email: 'jordan@example.com',
    created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    is_read: false,
    signal_data: {
      tone: 'gentle',
      duration: 2000,
      message: 'Sending calm vibes 🎵'
    }
  },
  {
    id: 'demo-3',
    signal_type: 'shape',
    sender_name: 'Sam Rivera',
    sender_email: 'sam@example.com',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    is_read: true,
    signal_data: {
      shape: 'circle',
      color: '#10b981',
      size: 64,
      pattern: 'pulse',
      message: 'All good here ✓'
    }
  },
  {
    id: 'demo-4',
    signal_type: 'look',
    sender_name: 'Taylor Kim',
    sender_email: 'taylor@example.com',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    is_read: true,
    signal_data: {
      colors: ['#3b82f6', '#06b6d4'],
      pattern: 'wave',
      message: 'Stay strong 💙'
    }
  },
  {
    id: 'demo-5',
    signal_type: 'shape',
    sender_name: 'Morgan Blake',
    sender_email: 'morgan@example.com',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    is_read: true,
    signal_data: {
      shape: 'square',
      color: '#f59e0b',
      size: 48,
      message: 'Check in when you can 🧡'
    }
  }
]

export function InboxPage() {
  const { text } = useSafeMode()
  const [signals, setSignals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showDemo, setShowDemo] = useState(false)

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await apiFetch('/signals/inbox')
        const realSignals = data.signals || []
        setSignals(realSignals)
        if (realSignals.length === 0) {
          setShowDemo(true)
        }
      } catch (err) {
        setError(err.message || 'Failed to load signals')
        setShowDemo(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  async function handleRespond(signalId, emoji) {
    if (signalId.startsWith('demo-')) {
      setSignals((prev) =>
        prev.map((s) => (s.id === signalId ? { ...s, is_read: true } : s))
      )
      return
    }
    
    try {
      await apiFetch(`/signals/${signalId}/read`, { method: 'PUT' })
      setSignals((prev) =>
        prev.map((s) => (s.id === signalId ? { ...s, is_read: true } : s))
      )
    } catch (err) {
      console.error('Failed to respond:', err)
    }
  }

  const displaySignals = showDemo && signals.length === 0 ? demoSignals : signals
  const unreadCount = displaySignals.filter((s) => !s.is_read).length

  return (
    <section className="mt-6 space-y-6">
      {/* Header Card */}
      <div className="rounded-3xl bg-gradient-to-br from-violet-500/10 via-purple-500/5 to-pink-500/10 p-6 ring-1 ring-white/10">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
              <span className="text-2xl">📬</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">{text.signals}</h2>
              <p className="text-sm text-white/60">Wordless messages from your circle</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {showDemo && signals.length === 0 && (
              <span className="rounded-full bg-gradient-to-r from-violet-500/30 to-purple-500/30 px-4 py-1.5 text-xs font-medium text-violet-200 ring-1 ring-violet-400/30 backdrop-blur-sm">
                ✨ Demo Mode
              </span>
            )}
            {unreadCount > 0 && (
              <div className="flex items-center gap-2 rounded-full bg-violet-500/20 px-4 py-2 ring-1 ring-violet-400/30">
                <span className="h-2 w-2 rounded-full bg-violet-400 animate-pulse" />
                <span className="text-sm font-medium text-violet-200">{unreadCount} new</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Signals Grid */}
      <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
        {error && !showDemo && (
          <div className="mb-4 rounded-2xl bg-rose-500/10 p-3 text-sm text-rose-200 ring-1 ring-rose-500/20">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center gap-3 py-12">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-violet-500" />
            <div className="text-sm text-white/60">Loading {text.signals}...</div>
          </div>
        ) : displaySignals.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-16">
            <div className="text-6xl">📭</div>
            <div className="text-xl font-medium text-white/70">No {text.signals} yet</div>
            <p className="text-sm text-white/50 text-center max-w-sm">
              When someone sends you a wordless signal, it will appear here. 
              You can respond with emojis to let them know you received it.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {displaySignals.map((signal) => (
              <SignalCard key={signal.id} signal={signal} onRespond={handleRespond} />
            ))}
          </div>
        )}
      </div>

      {/* Demo Info */}
      {showDemo && signals.length === 0 && (
        <div className="rounded-3xl bg-gradient-to-r from-violet-500/10 via-purple-500/10 to-pink-500/10 p-5 ring-1 ring-violet-500/20">
          <div className="flex items-start gap-4">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-violet-500/20 flex items-center justify-center">
              <span className="text-xl">💡</span>
            </div>
            <div>
              <div className="font-semibold text-white/90">Demo Signals</div>
              <p className="mt-1 text-sm text-white/60">
                These are example signals showing how SilentSignal enables wordless communication. 
                Real signals from your trusted circle will replace these.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
