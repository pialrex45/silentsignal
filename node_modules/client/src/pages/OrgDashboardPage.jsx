import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSafeMode } from '../lib/useSafeMode'
import { useAuth } from '../lib/useAuth'
import { apiFetch } from '../lib/api'

export function OrgDashboardPage() {
  const { text } = useSafeMode()
  const { user } = useAuth()
  const [stats, setStats] = useState({
    totalMembers: 0,
    activeToday: 0,
    checkinsThisWeek: 0,
    avgMoodScore: 0,
  })
  const [moodTrends, setMoodTrends] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        // In production, fetch real org data
        // For now, use demo data
        setStats({
          totalMembers: 24,
          activeToday: 18,
          checkinsThisWeek: 156,
          avgMoodScore: 7.2,
        })
        setMoodTrends([
          { day: 'Mon', positive: 65, neutral: 25, concern: 10 },
          { day: 'Tue', positive: 70, neutral: 20, concern: 10 },
          { day: 'Wed', positive: 60, neutral: 30, concern: 10 },
          { day: 'Thu', positive: 75, neutral: 18, concern: 7 },
          { day: 'Fri', positive: 68, neutral: 22, concern: 10 },
          { day: 'Sat', positive: 72, neutral: 20, concern: 8 },
          { day: 'Sun', positive: 78, neutral: 17, concern: 5 },
        ])
      } catch (error) {
        console.error('Failed to load org data:', error)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const statCards = [
    {
      label: 'Team Members',
      value: stats.totalMembers,
      icon: '👥',
      gradient: 'from-violet-500 to-purple-600',
      change: '+2 this month',
    },
    {
      label: 'Active Today',
      value: stats.activeToday,
      icon: '✅',
      gradient: 'from-emerald-500 to-teal-600',
      change: '75% participation',
    },
    {
      label: 'Weekly Check-ins',
      value: stats.checkinsThisWeek,
      icon: '📊',
      gradient: 'from-blue-500 to-cyan-600',
      change: '+12% vs last week',
    },
    {
      label: 'Wellness Score',
      value: stats.avgMoodScore.toFixed(1),
      icon: '💚',
      gradient: 'from-pink-500 to-rose-600',
      change: 'Team average',
    },
  ]

  return (
    <section className="mt-6 space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-cyan-500/10 backdrop-blur-xl bg-white/5 p-8 ring-1 ring-white/10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <span className="text-2xl">🏢</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Organization Dashboard</h2>
              <p className="text-sm text-white/60">Aggregate wellness insights</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-500/20 px-4 py-1.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/30">
              🔒 Privacy Mode Active
            </span>
          </div>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 p-4 ring-1 ring-amber-500/20">
        <div className="flex items-start gap-3">
          <span className="text-xl">🛡️</span>
          <div>
            <div className="font-semibold text-amber-200">Privacy-First Analytics</div>
            <p className="mt-1 text-sm text-white/60">
              This dashboard shows aggregate patterns only. Individual check-ins and personal data remain private. 
              You see trends, not people.
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, i) => (
          <div
            key={i}
            className="group rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 transition-all hover:bg-white/[0.08] hover:ring-white/20"
          >
            <div className="flex items-start justify-between">
              <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}>
                <span className="text-xl">{stat.icon}</span>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold tracking-tight">{stat.value}</div>
                <div className="text-xs text-white/50 mt-1">{stat.label}</div>
              </div>
            </div>
            <div className="mt-4 text-xs text-white/40">{stat.change}</div>
          </div>
        ))}
      </div>

      {/* Mood Trends Chart */}
      <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold">Weekly Wellness Patterns</h3>
            <p className="text-sm text-white/50">Aggregated mood distribution across team</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-emerald-500" />
              <span className="text-white/60">Positive</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-blue-500" />
              <span className="text-white/60">Neutral</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-amber-500" />
              <span className="text-white/60">Needs Support</span>
            </div>
          </div>
        </div>

        {/* Simple Bar Chart */}
        <div className="flex items-end justify-between gap-2 h-48">
          {moodTrends.map((day, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex flex-col-reverse h-40 rounded-xl overflow-hidden">
                <div
                  className="bg-emerald-500/80 transition-all duration-500"
                  style={{ height: `${day.positive}%` }}
                />
                <div
                  className="bg-blue-500/80 transition-all duration-500"
                  style={{ height: `${day.neutral}%` }}
                />
                <div
                  className="bg-amber-500/80 transition-all duration-500"
                  style={{ height: `${day.concern}%` }}
                />
              </div>
              <span className="text-xs text-white/50">{day.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          to="/org/reports"
          className="group rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 transition-all hover:bg-white/[0.08] hover:ring-white/20"
        >
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center mb-4">
            <span className="text-xl">📈</span>
          </div>
          <h3 className="font-semibold">View Reports</h3>
          <p className="mt-1 text-sm text-white/50">Detailed wellness analytics</p>
        </Link>

        <Link
          to="/org/resources"
          className="group rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 transition-all hover:bg-white/[0.08] hover:ring-white/20"
        >
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mb-4">
            <span className="text-xl">📚</span>
          </div>
          <h3 className="font-semibold">Manage Resources</h3>
          <p className="mt-1 text-sm text-white/50">Curate support materials</p>
        </Link>

        <Link
          to="/org/settings"
          className="group rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 transition-all hover:bg-white/[0.08] hover:ring-white/20"
        >
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center mb-4">
            <span className="text-xl">⚙️</span>
          </div>
          <h3 className="font-semibold">Settings</h3>
          <p className="mt-1 text-sm text-white/50">Configure organization</p>
        </Link>
      </div>

      {/* Insight Card */}
      <div className="rounded-3xl bg-gradient-to-br from-violet-500/10 via-purple-500/5 to-pink-500/10 p-6 ring-1 ring-violet-500/20">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 shrink-0 rounded-2xl bg-violet-500/20 flex items-center justify-center">
            <span className="text-2xl">💡</span>
          </div>
          <div>
            <h3 className="font-semibold text-violet-200">Weekly Insight</h3>
            <p className="mt-2 text-sm text-white/70">
              Your team's wellness score improved by <span className="text-emerald-400 font-medium">+8%</span> this week. 
              Peak engagement occurs on Thursdays. Consider scheduling important team activities mid-week 
              when energy levels are highest.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
