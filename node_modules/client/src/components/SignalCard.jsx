import { useState } from 'react'

const signalTypeConfig = {
  look: {
    icon: '👁️',
    label: 'Look',
    gradient: 'from-violet-500 via-purple-500 to-pink-500',
    glow: 'shadow-violet-500/30',
  },
  sound: {
    icon: '🎵',
    label: 'Sound',
    gradient: 'from-blue-500 via-cyan-500 to-teal-500',
    glow: 'shadow-cyan-500/30',
  },
  shape: {
    icon: '◆',
    label: 'Shape',
    gradient: 'from-emerald-500 via-green-500 to-lime-500',
    glow: 'shadow-emerald-500/30',
  },
}

function formatTimeAgo(dateString) {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m`
  if (diffHours < 24) return `${diffHours}h`
  if (diffDays < 7) return `${diffDays}d`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function SignalCard({ signal, onRespond }) {
  const { signal_type, signal_data, sender_name, sender_email, created_at, is_read } = signal
  const [playing, setPlaying] = useState(false)
  const [responded, setResponded] = useState(false)
  const [selectedEmoji, setSelectedEmoji] = useState(null)
  const [isHovered, setIsHovered] = useState(false)

  const config = signalTypeConfig[signal_type] || signalTypeConfig.shape

  function handlePlay() {
    if (signal_type === 'sound') {
      setPlaying(true)
      setTimeout(() => setPlaying(false), signal_data.duration || 2000)
    }
  }

  function handleRespond(emoji) {
    setSelectedEmoji(emoji)
    setResponded(true)
    onRespond?.(signal.id, emoji)
  }

  // Get initials for avatar
  const name = sender_name || sender_email || 'Unknown'
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  
  // Generate avatar color from name
  const avatarColors = [
    'from-violet-500 to-purple-600',
    'from-pink-500 to-rose-600',
    'from-blue-500 to-cyan-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
  ]
  const colorIndex = name.charCodeAt(0) % avatarColors.length
  const avatarColor = avatarColors[colorIndex]

  return (
    <div
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Card */}
      <div
        className={`relative flex flex-col overflow-hidden rounded-3xl bg-gradient-to-b from-white/[0.08] to-white/[0.02] backdrop-blur-xl ring-1 transition-all duration-500 ${
          !is_read 
            ? 'ring-violet-500/50 shadow-xl shadow-violet-500/20' 
            : 'ring-white/10 hover:ring-white/20 hover:shadow-lg hover:shadow-white/5'
        } ${isHovered ? 'scale-[1.02]' : ''}`}
      >
        {/* Animated gradient border effect for unread */}
        {!is_read && (
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-violet-500/20 via-purple-500/20 to-pink-500/20 animate-pulse" />
        )}

        {/* Signal Type Header - Visual Area */}
        <div className="relative h-36 overflow-hidden">
          {/* Background gradient */}
          <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient} opacity-80`} />
          
          {/* Animated pattern overlay */}
          <div className="absolute inset-0">
            {signal_type === 'look' && (
              <>
                <div 
                  className="absolute inset-0"
                  style={{
                    background: signal_data.colors
                      ? `linear-gradient(135deg, ${signal_data.colors.join(', ')})`
                      : undefined,
                  }}
                />
                {signal_data.pattern === 'pulse' && (
                  <div className="absolute inset-0 bg-white/10 animate-pulse" />
                )}
                {/* Floating orbs */}
                <div className="absolute top-4 left-4 h-16 w-16 rounded-full bg-white/20 blur-xl animate-float" />
                <div className="absolute bottom-4 right-8 h-12 w-12 rounded-full bg-white/15 blur-lg animate-float-delayed" />
              </>
            )}
            
            {signal_type === 'sound' && (
              <button 
                onClick={handlePlay}
                className="absolute inset-0 flex items-center justify-center"
              >
                {/* Sound waves */}
                <div className="flex items-end gap-1.5">
                  {[...Array(7)].map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 rounded-full bg-white/80 transition-all duration-300 ${playing ? 'animate-soundwave' : ''}`}
                      style={{
                        height: playing ? `${16 + Math.sin(i * 0.8) * 24}px` : '12px',
                        animationDelay: `${i * 80}ms`,
                      }}
                    />
                  ))}
                </div>
                {/* Play button overlay */}
                <div className={`absolute inset-0 flex items-center justify-center transition-opacity ${playing ? 'opacity-0' : 'opacity-100'}`}>
                  <div className="h-14 w-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center ring-2 ring-white/30 transition-transform hover:scale-110">
                    <span className="text-2xl ml-1">▶</span>
                  </div>
                </div>
                {playing && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white/20 backdrop-blur-sm px-3 py-1 text-xs font-medium">
                    Playing...
                  </div>
                )}
              </button>
            )}
            
            {signal_type === 'shape' && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div
                  className={`${signal_data.shape === 'circle' ? 'rounded-full' : signal_data.shape === 'square' ? 'rounded-2xl' : 'rounded-full'} transition-all duration-500 ${isHovered ? 'scale-110' : 'scale-100'}`}
                  style={{
                    backgroundColor: signal_data.color || '#10b981',
                    width: '72px',
                    height: '72px',
                    boxShadow: `0 0 60px ${signal_data.color || '#10b981'}80, 0 0 100px ${signal_data.color || '#10b981'}40`,
                  }}
                />
                {signal_data.pattern === 'pulse' && (
                  <div
                    className={`absolute ${signal_data.shape === 'circle' ? 'rounded-full' : 'rounded-2xl'} animate-ping opacity-30`}
                    style={{
                      backgroundColor: signal_data.color || '#10b981',
                      width: '72px',
                      height: '72px',
                    }}
                  />
                )}
              </div>
            )}
          </div>

          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />

          {/* Top badges */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
            <span className="rounded-full bg-white/20 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white flex items-center gap-1.5 ring-1 ring-white/20">
              <span>{config.icon}</span>
              {config.label}
            </span>
            <span className="rounded-full bg-black/30 backdrop-blur-md px-2.5 py-1 text-[11px] text-white/80">
              {formatTimeAgo(created_at)}
            </span>
          </div>

          {/* Unread badge */}
          {!is_read && (
            <div className="absolute top-3 right-14">
              <span className="flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-violet-500 ring-2 ring-slate-950" />
              </span>
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="relative flex flex-col gap-4 p-5">
          {/* Sender Info */}
          <div className="flex items-center gap-3">
            <div className={`relative h-11 w-11 shrink-0 rounded-xl bg-gradient-to-br ${avatarColor} flex items-center justify-center shadow-lg ring-2 ring-white/10`}>
              <span className="text-sm font-bold text-white">{initials}</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-white truncate">{name}</div>
              <div className="text-xs text-white/50">Sent you a {config.label.toLowerCase()}</div>
            </div>
          </div>

          {/* Message */}
          {signal_data.message && (
            <div className="rounded-2xl bg-white/5 p-3.5 ring-1 ring-white/10">
              <p className="text-sm text-white/80 leading-relaxed">{signal_data.message}</p>
            </div>
          )}

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

          {/* Response Section */}
          <div className="flex flex-col gap-3">
            <div className="text-xs text-white/40 font-medium uppercase tracking-wider">
              {responded ? 'You responded' : 'Quick respond'}
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-2">
                {['👍', '❤️', '🤗', '💪', '🙏'].map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleRespond(emoji)}
                    disabled={responded && selectedEmoji !== emoji}
                    className={`h-10 w-10 rounded-xl text-lg transition-all duration-300 ${
                      selectedEmoji === emoji
                        ? 'bg-gradient-to-br from-violet-500 to-purple-600 ring-2 ring-violet-400 scale-110 shadow-lg shadow-violet-500/30'
                        : 'bg-white/5 hover:bg-white/15 hover:scale-110 ring-1 ring-white/10 hover:ring-white/20'
                    } ${responded && selectedEmoji !== emoji ? 'opacity-40 cursor-not-allowed' : ''}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              {responded && (
                <div className="flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1.5 ring-1 ring-emerald-500/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="text-xs font-medium text-emerald-300">Sent</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Custom keyframes for animations */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-10px) scale(1.1); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-8px) scale(1.05); }
        }
        @keyframes soundwave {
          0%, 100% { height: 12px; }
          50% { height: 32px; }
        }
        .animate-float { animation: float 3s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 4s ease-in-out infinite 0.5s; }
        .animate-soundwave { animation: soundwave 0.5s ease-in-out infinite; }
      `}</style>
    </div>
  )
}
