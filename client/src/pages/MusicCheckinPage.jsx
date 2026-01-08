import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSafeMode } from '../lib/useSafeMode'
import { apiFetch } from '../lib/api'

const moods = ['Happy', 'Calm', 'Anxious', 'Sad', 'Energetic', 'Peaceful', 'Stressed', 'Content']
const genres = ['Ambient', 'Classical', 'Electronic', 'Jazz', 'Rock', 'Pop', 'Folk', 'Other']

export function MusicCheckinPage() {
  const navigate = useNavigate()
  const { text } = useSafeMode()
  const [selectedMood, setSelectedMood] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  async function handleSubmit() {
    if (!selectedMood || !selectedGenre) {
      setError('Please select both mood and genre')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const data = await apiFetch('/checkins/music', {
        method: 'POST',
        body: JSON.stringify({
          mood: selectedMood,
          genre: selectedGenre,
        }),
      })
      setResult(data)
    } catch (err) {
      setError(err.message || 'Failed to submit check-in')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto mt-10 max-w-3xl">
      <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
        <h2 className="text-2xl font-semibold tracking-tight">Music {text.checkin}</h2>
        <p className="mt-1 text-sm text-white/70">Share your mood through music</p>

        {error && (
          <div className="mt-4 rounded-2xl bg-rose-500/10 p-3 text-sm text-rose-200 ring-1 ring-rose-500/20">
            {error}
          </div>
        )}

        {!result ? (
          <>
            {/* Mood Selection */}
            <div className="mt-6">
              <div className="mb-3 text-sm font-medium text-white/70">Select your mood</div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {moods.map((mood) => (
                  <button
                    key={mood}
                    onClick={() => {
                      setSelectedMood(mood)
                      setError('')
                    }}
                    className={`rounded-2xl px-4 py-3 text-sm font-medium ring-1 transition ${
                      selectedMood === mood
                        ? 'bg-white/10 ring-white/20 text-white'
                        : 'bg-white/5 ring-white/10 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    {mood}
                  </button>
                ))}
              </div>
            </div>

            {/* Genre Selection */}
            <div className="mt-6">
              <div className="mb-3 text-sm font-medium text-white/70">Select music genre</div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {genres.map((genre) => (
                  <button
                    key={genre}
                    onClick={() => {
                      setSelectedGenre(genre)
                      setError('')
                    }}
                    className={`rounded-2xl px-4 py-3 text-sm font-medium ring-1 transition ${
                      selectedGenre === genre
                        ? 'bg-white/10 ring-white/20 text-white'
                        : 'bg-white/5 ring-white/10 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <button
                onClick={handleSubmit}
                disabled={!selectedMood || !selectedGenre || submitting}
                className="flex-1 rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100 disabled:opacity-60"
              >
                {submitting ? 'Analyzing...' : 'Submit'}
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="rounded-full bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15"
              >
                Cancel
              </button>
            </div>
          </>
        ) : (
          <div className="mt-6 rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
            <div className="mb-4">
              <div className="text-sm text-white/60">Analysis Result</div>
              <div
                className={`mt-2 text-lg font-semibold ${
                  result.status === 'safe'
                    ? 'text-emerald-400'
                    : result.status === 'unsafe'
                      ? 'text-rose-400'
                      : 'text-amber-400'
                }`}
              >
                Status: {result.status === 'safe' ? text.safe : result.status === 'unsafe' ? text.unsafe : text.caution}
              </div>
            </div>
            {result.analysis && (
              <div className="text-sm text-white/70">
                Confidence: {Math.round((result.analysis.confidence || 0) * 100)}%
              </div>
            )}
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
