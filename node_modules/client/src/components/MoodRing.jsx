import { useEffect, useState } from 'react'

const moodColors = {
  happy: 'from-yellow-400 via-orange-400 to-pink-400',
  calm: 'from-blue-400 via-indigo-400 to-purple-400',
  anxious: 'from-orange-400 via-red-400 to-rose-400',
  sad: 'from-indigo-400 via-purple-400 to-pink-400',
  neutral: 'from-gray-400 via-slate-400 to-gray-500',
}

export function MoodRing({ mood = 'neutral', size = 200, animated = true }) {
  const [rotation, setRotation] = useState(0)

  useEffect(() => {
    if (!animated) return
    const interval = setInterval(() => {
      setRotation((prev) => (prev + 1) % 360)
    }, 50)
    return () => clearInterval(interval)
  }, [animated])

  const colorClass = moodColors[mood] || moodColors.neutral

  return (
    <div className="relative flex items-center justify-center">
      <div
        className={`absolute rounded-full bg-gradient-to-br ${colorClass} blur-xl opacity-50 transition-all duration-500`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transform: `rotate(${rotation}deg)`,
        }}
      />
      <div
        className={`relative rounded-full bg-gradient-to-br ${colorClass} ring-4 ring-white/10 transition-all duration-500`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          transform: `rotate(${-rotation * 0.5}deg)`,
        }}
      >
        <div className="absolute inset-0 rounded-full bg-gradient-to-t from-black/20 to-transparent" />
      </div>
    </div>
  )
}
