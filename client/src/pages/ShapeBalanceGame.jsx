import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

class Shape {
  constructor(x, y, type) {
    this.x = x
    this.y = y
    this.type = type // 'circle', 'blob', 'line'
    this.vx = (Math.random() - 0.5) * 0.5
    this.vy = (Math.random() - 0.5) * 0.5
    this.size = 20 + Math.random() * 40
    this.rotation = Math.random() * Math.PI * 2
    this.rotationSpeed = (Math.random() - 0.5) * 0.02
    this.dragging = false
    this.dragOffsetX = 0
    this.dragOffsetY = 0
    this.baseColor = {
      h: Math.random() * 60 + 200, // Purple/blue range
      s: 50 + Math.random() * 30,
      l: 50 + Math.random() * 20,
    }
  }

  draw(ctx) {
    ctx.save()
    ctx.translate(this.x, this.y)
    ctx.rotate(this.rotation)

    const color = `hsl(${this.baseColor.h}, ${this.baseColor.s}%, ${this.baseColor.l}%)`
    ctx.fillStyle = color
    ctx.strokeStyle = color
    ctx.lineWidth = 2

    if (this.type === 'circle') {
      ctx.beginPath()
      ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2)
      ctx.fill()
    } else if (this.type === 'blob') {
      ctx.beginPath()
      const points = 8
      for (let i = 0; i < points; i++) {
        const angle = (i / points) * Math.PI * 2
        const radius = this.size / 2 + Math.sin(angle * 3) * 5
        const x = Math.cos(angle) * radius
        const y = Math.sin(angle) * radius
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fill()
    } else if (this.type === 'line') {
      ctx.beginPath()
      ctx.moveTo(-this.size / 2, 0)
      ctx.lineTo(this.size / 2, 0)
      ctx.stroke()
    }

    ctx.restore()
  }

  update(width, height, shapes) {
    if (!this.dragging) {
      // Organic movement
      this.x += this.vx
      this.y += this.vy

      // Boundary bounce
      if (this.x < this.size / 2 || this.x > width - this.size / 2) {
        this.vx *= -1
        this.x = Math.max(this.size / 2, Math.min(width - this.size / 2, this.x))
      }
      if (this.y < this.size / 2 || this.y > height - this.size / 2) {
        this.vy *= -1
        this.y = Math.max(this.size / 2, Math.min(height - this.size / 2, this.y))
      }

      // Gentle rotation
      this.rotation += this.rotationSpeed

      // Calculate distance to other shapes for jitter effect
      let minDistance = Infinity
      shapes.forEach((other) => {
        if (other !== this) {
          const dx = this.x - other.x
          const dy = this.y - other.y
          const distance = Math.sqrt(dx * dx + dy * dy)
          minDistance = Math.min(minDistance, distance)
        }
      })

      // Add jitter if shapes are too close
      const jitterThreshold = 100
      if (minDistance < jitterThreshold) {
        const jitterAmount = (jitterThreshold - minDistance) / jitterThreshold
        this.vx += (Math.random() - 0.5) * jitterAmount * 2
        this.vy += (Math.random() - 0.5) * jitterAmount * 2
      }

      // Damping
      this.vx *= 0.98
      this.vy *= 0.98
    }
  }

  contains(x, y) {
    const dx = x - this.x
    const dy = y - this.y
    return Math.sqrt(dx * dx + dy * dy) < this.size / 2
  }
}

export function ShapeBalanceGame() {
  const canvasRef = useRef(null)
  const shapesRef = useRef([])
  const animationFrameRef = useRef(null)
  const [calmness, setCalmness] = useState(1)
  const navigate = useNavigate()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1
    
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.scale(dpr, dpr)
      return { width: rect.width, height: rect.height }
    }

    const { width, height } = resizeCanvas()

    // Initialize shapes
    const shapeTypes = ['circle', 'blob', 'line']
    shapesRef.current = []
    for (let i = 0; i < 8; i++) {
      const type = shapeTypes[Math.floor(Math.random() * shapeTypes.length)]
      shapesRef.current.push(
        new Shape(
          Math.random() * width,
          Math.random() * height,
          type
        )
      )
    }

    const handleResize = () => {
      resizeCanvas()
    }
    window.addEventListener('resize', handleResize)

    let mouseX = 0
    let mouseY = 0
    let draggedShape = null

    const handleMouseDown = (e) => {
      const rect = canvas.getBoundingClientRect()
      mouseX = e.clientX - rect.left
      mouseY = e.clientY - rect.top

      for (let shape of shapesRef.current) {
        if (shape.contains(mouseX, mouseY)) {
          shape.dragging = true
          shape.dragOffsetX = mouseX - shape.x
          shape.dragOffsetY = mouseY - shape.y
          draggedShape = shape
          break
        }
      }
    }

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      mouseX = e.clientX - rect.left
      mouseY = e.clientY - rect.top

      if (draggedShape) {
        draggedShape.x = mouseX - draggedShape.dragOffsetX
        draggedShape.y = mouseY - draggedShape.dragOffsetY
      }
    }

    const handleMouseUp = () => {
      if (draggedShape) {
        draggedShape.dragging = false
        draggedShape = null
      }
    }

    canvas.addEventListener('mousedown', handleMouseDown)
    canvas.addEventListener('mousemove', handleMouseMove)
    canvas.addEventListener('mouseup', handleMouseUp)
    canvas.addEventListener('mouseleave', handleMouseUp)

    const animate = () => {
      const rect = canvas.getBoundingClientRect()
      ctx.clearRect(0, 0, rect.width, rect.height)

      // Update shapes
      shapesRef.current.forEach((shape) => {
        shape.update(rect.width, rect.height, shapesRef.current)
      })

      // Calculate calmness based on shape distribution
      let totalDistance = 0
      let pairCount = 0
      shapesRef.current.forEach((shape, i) => {
        shapesRef.current.slice(i + 1).forEach((other) => {
          const dx = shape.x - other.x
          const dy = shape.y - other.y
          const distance = Math.sqrt(dx * dx + dy * dy)
          totalDistance += distance
          pairCount++
        })
      })
      const avgDistance = pairCount > 0 ? totalDistance / pairCount : 0
      const maxDistance = Math.sqrt(rect.width * rect.width + rect.height * rect.height)
      const newCalmness = Math.min(1, Math.max(0, avgDistance / (maxDistance * 0.3)))
      setCalmness(newCalmness)

      // Draw shapes
      shapesRef.current.forEach((shape) => {
        shape.draw(ctx)
      })

      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', handleResize)
      canvas.removeEventListener('mousedown', handleMouseDown)
      canvas.removeEventListener('mousemove', handleMouseMove)
      canvas.removeEventListener('mouseup', handleMouseUp)
      canvas.removeEventListener('mouseleave', handleMouseUp)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [])

  // Background color based on calmness
  const bgHue = 200 + calmness * 60 // Blue to purple
  const bgSaturation = 20 + (1 - calmness) * 30
  const bgLightness = 5 + calmness * 5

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
          <h2 className="text-2xl font-bold tracking-tight">Shape Balance</h2>
          <p className="mt-1 text-sm text-white/70">Arrange shapes until it feels right.</p>
        </div>

        <div
          className="rounded-2xl overflow-hidden ring-1 ring-white/20"
          style={{
            backgroundColor: `hsl(${bgHue}, ${bgSaturation}%, ${bgLightness}%)`,
            minHeight: '500px',
            position: 'relative',
          }}
        >
          <canvas
            ref={canvasRef}
            className="w-full h-full cursor-grab active:cursor-grabbing"
            style={{ display: 'block', minHeight: '500px' }}
          />
        </div>

        <p className="mt-4 text-xs text-white/50 text-center">
          This is not a game to win. It's a space to settle emotion.
        </p>
      </div>
    </section>
  )
}
