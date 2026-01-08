import { useSafeMode } from '../lib/useSafeMode'

export function SafeModeToggle() {
  const { safeMode, setSafeMode } = useSafeMode()

  return (
    <button
      onClick={() => setSafeMode(!safeMode)}
      className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs font-medium text-white/70 ring-1 ring-white/10 transition hover:bg-white/10"
      title={safeMode ? 'Disable Safe Mode' : 'Enable Safe Mode'}
    >
      <span className={`h-2 w-2 rounded-full transition ${safeMode ? 'bg-emerald-400' : 'bg-white/30'}`} />
      {safeMode ? 'Wellness Mode' : 'Standard Mode'}
    </button>
  )
}
