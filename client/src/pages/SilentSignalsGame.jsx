import { useNavigate } from 'react-router-dom'

export function SilentSignalsGame() {
  const navigate = useNavigate()

  return (
    <section className="mt-6 space-y-6">
      <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
        <div className="mb-4">
          <button
            onClick={() => navigate('/games')}
            className="text-sm text-white/60 hover:text-white transition mb-4"
          >
            ← Back to Games
          </button>
          <h2 className="text-2xl font-bold tracking-tight">Silent Signals</h2>
          <p className="mt-1 text-sm text-white/70">Express without words.</p>
        </div>

        <div className="rounded-2xl bg-white/5 p-12 text-center ring-1 ring-white/10 min-h-[500px] flex items-center justify-center">
          <div>
            <p className="text-white/60 mb-4">Coming soon</p>
            <p className="text-xs text-white/50">
              This is not a game to win. It's a space to settle emotion.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
