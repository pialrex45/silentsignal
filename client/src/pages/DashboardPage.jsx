import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Spline from '@splinetool/react-spline'
import { useSafeMode } from '../lib/useSafeMode'
import { apiFetch } from '../lib/api'
import { MoodRing } from '../components/MoodRing'
import { MoodTimelineDots } from '../components/MoodTimelineDots'

export function DashboardPage() {
  const { text } = useSafeMode()
  const [mood, setMood] = useState('neutral')
  const [moodHistory, setMoodHistory] = useState([])
  const [recentCheckins, setRecentCheckins] = useState([])
  const [loading, setLoading] = useState(true)

  // Helper to detect mood from checkin
  const detectMood = (checkin) => {
    const data = checkin.checkin_data || {}
    const status = checkin.status?.toLowerCase() || ''
    
    // Check status first
    if (status === 'unsafe') return 'anxious'
    if (status === 'safe') return 'calm'
    
    // Check mood field in data
    const moodField = (data.mood || data.detected_mood || '').toLowerCase()
    if (moodField.includes('happy') || moodField.includes('joy')) return 'happy'
    if (moodField.includes('calm') || moodField.includes('relax') || moodField.includes('peace')) return 'calm'
    if (moodField.includes('anxious') || moodField.includes('stress') || moodField.includes('worried')) return 'anxious'
    if (moodField.includes('sad') || moodField.includes('depress')) return 'sad'
    
    // Check emotion from camera checkin
    const emotion = (data.emotion || data.detected_emotion || '').toLowerCase()
    if (emotion.includes('happy') || emotion.includes('smile')) return 'happy'
    if (emotion.includes('sad') || emotion.includes('frown')) return 'sad'
    if (emotion.includes('angry') || emotion.includes('fear')) return 'anxious'
    
    return 'neutral'
  }

  useEffect(() => {
    async function load() {
      try {
        const [checkinsData] = await Promise.all([
          apiFetch('/checkins/recent?limit=7').catch(() => ({ checkins: [] })),
        ])
        const checkins = checkinsData.checkins || []
        setRecentCheckins(checkins)
        
        // Extract mood history from checkins
        const moods = checkins.map(detectMood)
        setMoodHistory(moods)
        
        // Set current mood from most recent checkin
        if (moods.length > 0) {
          setMood(moods[0])
        }
      } catch (error) {
        console.error('Failed to load dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const gradientTheme = {
    happy: 'from-yellow-500/20 via-orange-500/20 to-pink-500/20',
    calm: 'from-blue-500/20 via-indigo-500/20 to-purple-500/20',
    anxious: 'from-orange-500/20 via-red-500/20 to-rose-500/20',
    sad: 'from-indigo-500/20 via-purple-500/20 to-pink-500/20',
    neutral: 'from-gray-500/20 via-slate-500/20 to-gray-500/20',
  }

  const gradientClass = gradientTheme[mood] || gradientTheme.neutral

  return (
    <section className="mt-6 space-y-6">
      {/* Hero Section with 3D Robot */}
      <div className="grid gap-6 lg:grid-cols-[1fr,500px]">
        {/* Left: Welcome & Stats */}
        <div className={`rounded-3xl bg-gradient-to-br ${gradientClass} backdrop-blur-xl bg-white/5 p-8 ring-1 ring-white/10`}>
          <div className="flex items-center gap-4 mb-6">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <span className="text-2xl">👋</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">{text.dashboard}</h2>
              <p className="text-sm text-white/60">Your {text.safety} hub</p>
            </div>
          </div>

          {/* Mood Ring & Timeline */}
          <div className="flex flex-col items-center gap-8 sm:flex-row sm:justify-around">
            <div className="flex flex-col items-center gap-3">
              <MoodRing mood={mood} size={100} animated={true} />
              <span className="text-xs font-medium text-white/70 capitalize">{mood} Mood</span>
            </div>
            <div className="flex flex-col items-center gap-3">
              <MoodTimelineDots moods={moodHistory} size={16} />
              <span className="text-sm font-medium text-white/70">7-Day Timeline</span>
            </div>
          </div>
        </div>

        {/* Right: 3D Robot Card */}
        <div className="relative rounded-3xl bg-gradient-to-br from-violet-500/10 via-purple-500/10 to-fuchsia-500/10 ring-1 ring-white/20 overflow-hidden min-h-[450px]">
          <div className="absolute inset-0">
            <Spline
              scene="https://prod.spline.design/r9-Y3Sw0zVD4iHZP/scene.splinecode"
              style={{ width: '100%', height: '100%' }}
            />
          </div>
          {/* Glow effect */}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/80 to-transparent pointer-events-none" />
          <div className="absolute bottom-4 left-4 right-4 text-center pointer-events-none">
            <span className="text-xs font-medium text-white/50 bg-black/30 px-3 py-1 rounded-full backdrop-blur-sm">
              ✨ Interactive 3D Assistant
            </span>
          </div>
        </div>
      </div>

      {/* Play a Signal Card */}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10 backdrop-blur-xl bg-white/5 p-6 ring-1 ring-white/10">
        <div className="mb-4">
          <h3 className="text-lg font-semibold">Play a Signal</h3>
          <p className="mt-1 text-sm text-white/60">When words feel heavy, play instead.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/games/shape-balance"
            className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-medium text-white ring-1 ring-white/20 transition hover:bg-white/15 hover:ring-white/30"
          >
            Shape Balance
          </Link>
          <Link
            to="/games/silent-signals"
            className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-medium text-white ring-1 ring-white/20 transition hover:bg-white/15 hover:ring-white/30"
          >
            Silent Signals
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Link
          to="/checkin/camera"
          className="group rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02] p-5 ring-1 ring-white/10 transition-all hover:ring-white/25 hover:bg-white/10 hover:scale-[1.02]"
        >
          <div className="mb-3 h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center ring-1 ring-white/10">
            <span className="text-xl">📷</span>
          </div>
          <div className="text-sm font-semibold">Camera {text.checkin}</div>
          <div className="mt-1 text-xs text-white/50">Visual analysis</div>
        </Link>

        <Link
          to="/checkin/music"
          className="group rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02] p-5 ring-1 ring-white/10 transition-all hover:ring-white/25 hover:bg-white/10 hover:scale-[1.02]"
        >
          <div className="mb-3 h-10 w-10 rounded-xl bg-gradient-to-br from-pink-500/20 to-rose-500/20 flex items-center justify-center ring-1 ring-white/10">
            <span className="text-xl">🎵</span>
          </div>
          <div className="text-sm font-semibold">Music {text.checkin}</div>
          <div className="mt-1 text-xs text-white/50">Mood & genre</div>
        </Link>

        <Link
          to="/checkin/covert"
          className="group rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02] p-5 ring-1 ring-white/10 transition-all hover:ring-white/25 hover:bg-white/10 hover:scale-[1.02]"
        >
          <div className="mb-3 h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center ring-1 ring-white/10">
            <span className="text-xl">🔒</span>
          </div>
          <div className="text-sm font-semibold">Covert {text.checkin}</div>
          <div className="mt-1 text-xs text-white/50">Quick status</div>
        </Link>

        <Link
          to="/inbox"
          className="group rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02] p-5 ring-1 ring-white/10 transition-all hover:ring-white/25 hover:bg-white/10 hover:scale-[1.02]"
        >
          <div className="mb-3 h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center ring-1 ring-white/10">
            <span className="text-xl">📬</span>
          </div>
          <div className="text-sm font-semibold">{text.signals}</div>
          <div className="mt-1 text-xs text-white/50">View messages</div>
        </Link>

        <Link
          to="/resources"
          className="group rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02] p-5 ring-1 ring-white/10 transition-all hover:ring-white/25 hover:bg-white/10 hover:scale-[1.02]"
        >
          <div className="mb-3 h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-green-500/20 flex items-center justify-center ring-1 ring-white/10">
            <span className="text-xl">💚</span>
          </div>
          <div className="text-sm font-semibold">{text.resources}</div>
          <div className="mt-1 text-xs text-white/50">Get support</div>
        </Link>
      </div>

      {/* Recent Activity */}
      {recentCheckins.length > 0 && (
        <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
          <h3 className="text-lg font-semibold mb-4">Recent {text.checkin}s</h3>
          <div className="space-y-3">
            {recentCheckins.slice(0, 3).map((checkin) => (
              <div key={checkin.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 transition hover:bg-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-white capitalize">{checkin.checkin_type} {text.checkin}</div>
                    <div className="mt-1 text-xs text-white/50">
                      {new Date(checkin.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      checkin.status === 'safe'
                        ? 'bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-500/25'
                        : checkin.status === 'unsafe'
                          ? 'bg-rose-500/15 text-rose-200 ring-1 ring-rose-500/25'
                          : 'bg-amber-500/15 text-amber-200 ring-1 ring-amber-500/25'
                    }`}
                  >
                    {checkin.status === 'safe' ? text.safe : checkin.status === 'unsafe' ? text.unsafe : text.caution}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
