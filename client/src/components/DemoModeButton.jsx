import { useState } from 'react'
import { apiFetch } from '../lib/api'

export function DemoModeButton() {
  const [loading, setLoading] = useState(false)

  async function handleDemo() {
    setLoading(true)
    try {
      // Create demo scenario: send a signal, create a check-in, create an alert
      await Promise.all([
        apiFetch('/signals/share', {
          method: 'POST',
          body: JSON.stringify({
            recipient_id: 1, // Assuming user 1 exists
            signal_type: 'look',
            signal_data: {
              colors: ['#00FF00', '#00CC00'],
              pattern: 'pulse',
              duration: 2000,
            },
            message_context: 'Demo signal',
          }),
        }).catch(() => {}),
        apiFetch('/checkins/music', {
          method: 'POST',
          body: JSON.stringify({
            mood: 'calm',
            genre: 'ambient',
          }),
        }).catch(() => {}),
        apiFetch('/alerts/checkin', {
          method: 'POST',
          body: JSON.stringify({
            severity: 'green',
            title: 'Demo Alert',
            message: 'This is a demo scenario',
          }),
        }).catch(() => {}),
      ])
      alert('Demo scenario created! Check your inbox and dashboard.')
    } catch (error) {
      console.error('Demo failed:', error)
      alert('Demo scenario created (some actions may have failed)')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleDemo}
      disabled={loading}
      className="rounded-full bg-purple-500/20 px-4 py-2 text-sm font-medium text-purple-200 ring-1 ring-purple-500/30 transition hover:bg-purple-500/30 disabled:opacity-60"
    >
      {loading ? 'Creating...' : '🎭 Demo Mode'}
    </button>
  )
}
