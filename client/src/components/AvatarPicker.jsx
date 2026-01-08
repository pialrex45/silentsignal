import { useEffect, useMemo, useState } from 'react'
import { createAvatar } from '@dicebear/core'
import { avataaars } from '@dicebear/collection'

function svgToDataUrl(svg) {
  const encoded = encodeURIComponent(svg)
    .replace(/'/g, '%27')
    .replace(/\(/g, '%28')
    .replace(/\)/g, '%29')
  return `data:image/svg+xml;charset=UTF-8,${encoded}`
}

async function svgToPngDataUrl(svg, size = 256) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, size, size)
      ctx.drawImage(img, 0, 0, size, size)
      const png = canvas.toDataURL('image/png')
      resolve(png)
    }
    img.onerror = () => resolve(null)
    img.src = svgToDataUrl(svg)
  })
}

function generateSeeds(count = 12) {
  const seeds = []
  for (let i = 0; i < count; i++) seeds.push(`silentsignal-${i + 1}`)
  return seeds
}

export function AvatarPicker({ onSelect }) {
  const seeds = useMemo(() => generateSeeds(12), [])
  const [previews, setPreviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function build() {
      setLoading(true)
      const list = []
      for (const seed of seeds) {
        const avatar = createAvatar(avataaars, {
          seed,
          radius: 50,
          backgroundColor: ['f59e0b', '10b981', '3b82f6', '8b5cf6', 'ef4444', '14b8a6'],
          backgroundType: ['gradientLinear', 'solid'],
        })
        const svg = avatar.toString()
        const preview = svgToDataUrl(svg)
        const png = await svgToPngDataUrl(svg, 256)
        list.push({ preview, png })
      }
      if (!cancelled) {
        setPreviews(list)
        setLoading(false)
      }
    }
    build()
    return () => {
      cancelled = true
    }
  }, [seeds])

  if (loading) {
    return (
      <div className="text-xs text-white/70">Loading avatars…</div>
    )
  }

  return (
    <div className="flex-1">
      <div className="text-xs font-medium text-white/70 mb-2">Quick Avatars</div>
      <div className="grid grid-cols-6 gap-2">
        {previews.map((item, idx) => (
          <button
            type="button"
            key={idx}
            onClick={() => onSelect?.(item)}
            title="Select avatar"
            className="group h-10 w-10 overflow-hidden rounded-full ring-1 ring-white/10 hover:ring-white/30 focus:outline-none focus:ring-white/50"
          >
            <img src={item.preview} alt="avatar" className="h-full w-full object-cover transition group-hover:scale-105" />
          </button>
        ))}
      </div>
    </div>
  )
}

export default AvatarPicker
