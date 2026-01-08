import { useMemo } from 'react'

const moodColors = {
  happy: 'bg-yellow-400',
  calm: 'bg-blue-400',
  anxious: 'bg-orange-400',
  sad: 'bg-indigo-400',
  neutral: 'bg-gray-400',
}

export function MoodTimelineDots({ moods = [], size = 12 }) {
  // Ensure we have exactly 7 dots
  const dots = useMemo(() => {
    const result = Array(7).fill(null)
    const recentMoods = moods.slice(-7).reverse()
    recentMoods.forEach((mood, index) => {
      if (index < 7) {
        result[index] = mood
      }
    })
    return result
  }, [moods])

  return (
    <div className="flex items-center gap-2">
      {dots.map((mood, index) => {
        const colorClass = mood ? moodColors[mood] || moodColors.neutral : 'bg-white/10'
        const isActive = !!mood

        return (
          <div
            key={index}
            className={`rounded-full transition-all duration-300 ${
              isActive ? colorClass : 'bg-white/10'
            }`}
            style={{
              width: `${size}px`,
              height: `${size}px`,
              opacity: isActive ? 1 : 0.3,
            }}
            title={mood ? `Day ${7 - index}: ${mood}` : 'No data'}
          />
        )
      })}
    </div>
  )
}
