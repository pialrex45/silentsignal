import { Link } from 'react-router-dom'

const games = [
  {
    id: 'shape-balance',
    name: 'Shape Balance',
    description: 'Arrange shapes until it feels right.',
    theme: 'w8',
    path: '/games/shape-balance',
  },
  {
    id: 'silent-signals',
    name: 'Silent Signals',
    description: 'Express without words.',
    theme: 'w6',
    path: '/games/silent-signals',
  },
]

export function GamesPage() {
  return (
    <section className="mt-6 space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10 backdrop-blur-xl bg-white/5 p-8 ring-1 ring-white/10">
        <div className="flex items-center gap-4 mb-6">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <span className="text-2xl">🎮</span>
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Games</h2>
            <p className="text-sm text-white/60">Emotional tools for when words feel heavy</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {games.map((game) => (
          <Link
            key={game.id}
            to={game.path}
            className="group rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 transition-all hover:bg-white/10 hover:ring-white/20 hover:scale-[1.02]"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-semibold mb-2">{game.name}</h3>
                <p className="text-sm text-white/70">{game.description}</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-medium text-indigo-200 ring-1 ring-indigo-500/30">
                {game.theme}
              </span>
              <span className="text-sm text-white/50 group-hover:text-white transition">Play →</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
        <p className="text-xs text-white/50 text-center">
          These are not games to win. They are spaces to settle emotion.
        </p>
      </div>
    </section>
  )
}
