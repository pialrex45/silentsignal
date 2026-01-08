import { Link } from 'react-router-dom'
import Spline from '@splinetool/react-spline'
import { useAuth } from '../lib/useAuth'
import { FeatureCard } from '../components/FeatureCard'

export function HomePage() {
  const { user } = useAuth()

  return (
    <div className="space-y-16 py-8">
      {/* ═══════════════════════════════════════════════════════════════
          (1) HERO + (2) RIGHT CARD
      ═══════════════════════════════════════════════════════════════ */}
      <section className="grid gap-10 lg:grid-cols-2 lg:items-center">
        {/* LEFT: Hero Content */}
        <div className="space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-1.5 text-xs font-medium text-white/80 ring-1 ring-white/10">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            Wordless Communication • Safety-First
          </div>

          {/* Headline */}
          <h1 className="text-balance text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            <span className="bg-gradient-to-r from-white via-white to-white/60 bg-clip-text text-transparent">
              SilentSignal
            </span>
          </h1>

          {/* Subheadline */}
          <p className="text-xl font-medium text-white/80 sm:text-2xl">
            Speak without words.
            <br />
            <span className="text-white/60">When silence needs a signal.</span>
          </p>

          {/* Body */}
          <p className="max-w-lg text-base text-white/60 leading-relaxed">
            SilentSignal enables people to communicate emotion and request help using{' '}
            <span className="text-white/80 font-medium">look</span>,{' '}
            <span className="text-white/80 font-medium">sound</span>, and{' '}
            <span className="text-white/80 font-medium">shape</span>—without exposure.
          </p>

          {/* Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {user ? (
              <Link
                to="/dashboard"
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-white/10 transition hover:bg-slate-100 hover:scale-105"
              >
                Go to Dashboard
              </Link>
            ) : (
              <Link
                to="/signup"
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-white/10 transition hover:bg-slate-100 hover:scale-105"
              >
                Go to Dashboard
              </Link>
            )}
            <Link
              to="/dashboard"
              className="rounded-full bg-white/10 px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/15 hover:ring-white/30"
            >
              Run Demo Scenario
            </Link>
          </div>

          {/* Small note */}
          <p className="text-xs text-white/40 pt-1">
            Demo flow: <span className="text-white/60">Check-in → Share Preview → Covert Check-in</span>
          </p>
        </div>

        {/* RIGHT: 3D Card */}
        <div className="relative overflow-hidden rounded-3xl ring-1 ring-white/10">
          {/* Spline 3D Scene */}
          <Spline
            scene="https://prod.spline.design/90QrxhFhCZekIWDO/scene.splinecode"
            style={{ width: '100%', height: '85vh', minHeight: '550px' }}
          />

          {/* Edge gradients */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/90 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-slate-950/60 to-transparent" />
          <div className="pointer-events-none absolute left-0 inset-y-0 w-12 bg-gradient-to-r from-slate-950/80 to-transparent" />
          <div className="pointer-events-none absolute right-0 inset-y-0 w-12 bg-gradient-to-l from-slate-950/80 to-transparent" />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          (3) FEATURE CARDS
      ═══════════════════════════════════════════════════════════════ */}
      <section>
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-white/90">How It Works</h2>
          <p className="mt-1 text-sm text-white/50">Three ways to signal without speaking</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <FeatureCard
            icon="📷"
            title="Mood Check-ins (Look)"
            description="Camera check-ins generate a wordless mood signal visible only to those you trust."
            to="/checkin/camera"
          />
          <FeatureCard
            icon="💠"
            title="Signal Cards (Shape/Light)"
            description="Emotion becomes a shareable visual language—colors, shapes, and light patterns."
            to="/inbox"
          />
          <FeatureCard
            icon="🛡️"
            title="Covert Safety Mode"
            description="Green/Yellow/Red check-ins that look normal but alert trusted contacts when you need help."
            to="/checkin/covert"
          />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          (5) PRIVACY MICRO-COPY
      ═══════════════════════════════════════════════════════════════ */}
      <section className="text-center pb-4">
        <p className="text-xs text-white/40">
          🔒 Opt-in sharing. No diagnosis. Safe Mode disguises the UI when needed.
        </p>
      </section>
    </div>
  )
}
