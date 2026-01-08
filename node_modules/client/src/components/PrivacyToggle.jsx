import { useState } from 'react'

export function PrivacyToggle({ onToggle, defaultPrivate = false }) {
  const [isPrivate, setIsPrivate] = useState(defaultPrivate)

  function handleToggle() {
    const newValue = !isPrivate
    setIsPrivate(newValue)
    onToggle?.(newValue)
  }

  return (
    <button
      onClick={handleToggle}
      className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs font-medium text-white/70 ring-1 ring-white/10 transition hover:bg-white/10"
    >
      <span className={`h-2 w-2 rounded-full transition ${isPrivate ? 'bg-amber-400' : 'bg-white/30'}`} />
      {isPrivate ? 'Private' : 'Visible'}
    </button>
  )
}
