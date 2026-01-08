import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../lib/api'
import { useSafeMode } from '../lib/useSafeMode'

export function CameraCheckinPage() {
  const navigate = useNavigate()
  const { text } = useSafeMode()
  const [preview, setPreview] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [cameraActive, setCameraActive] = useState(false)
  const fileInputRef = useRef(null)
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  function handleFileSelect(e) {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setPreview(event.target.result)
        setError('')
      }
      reader.readAsDataURL(file)
    }
  }

  async function startCamera() {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: 640, height: 480 } 
      })
      streamRef.current = stream
      setCameraActive(true)
      // Wait for video element to render
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play()
        }
      }, 100)
    } catch (err) {
      setError('Camera access denied. Please allow camera permission or upload an image.')
      console.error('Camera error:', err)
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    setCameraActive(false)
  }

  function capturePhoto() {
    if (videoRef.current && videoRef.current.readyState >= 2) {
      const canvas = document.createElement('canvas')
      canvas.width = videoRef.current.videoWidth || 640
      canvas.height = videoRef.current.videoHeight || 480
      const ctx = canvas.getContext('2d')
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8)
      setPreview(dataUrl)
      stopCamera()
    } else {
      setError('Camera not ready. Please wait and try again.')
    }
  }

  async function handleAnalyze() {
    if (!preview) return

    setAnalyzing(true)
    setError('')
    try {
      // Extract base64 from data URL
      const base64 = preview.split(',')[1]

      const data = await apiFetch('/checkins/camera', {
        method: 'POST',
        body: JSON.stringify({
          image_base64: base64,
        }),
      })

      setResult(data)
    } catch (err) {
      setError(err.message || 'Analysis failed. Please try again.')
    } finally {
      setAnalyzing(false)
    }
  }

  function handleReset() {
    setPreview(null)
    setResult(null)
    setError('')
    stopCamera()
  }

  // Get mood emoji and color from analysis
  const getMoodInfo = (analysis) => {
    if (!analysis?.details) return { emoji: '😐', mood: 'neutral', color: 'text-white/70' }
    const status = analysis.status || 'safe'
    if (status === 'unsafe') return { emoji: '😰', mood: 'distressed', color: 'text-rose-400' }
    if (status === 'caution') return { emoji: '😟', mood: 'concerned', color: 'text-amber-400' }
    return { emoji: '😊', mood: 'calm', color: 'text-emerald-400' }
  }

  return (
    <section className="mx-auto mt-10 max-w-3xl">
      <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
        <h2 className="text-2xl font-semibold tracking-tight">Camera {text.checkin}</h2>
        <p className="mt-1 text-sm text-white/70">Capture and analyze your {text.safety} status</p>

        {error && (
          <div className="mt-4 rounded-2xl bg-rose-500/10 p-3 text-sm text-rose-200 ring-1 ring-rose-500/20">
            {error}
          </div>
        )}

        {/* Preview/Camera */}
        <div className="mt-6">
          {/* No image, no camera - show options */}
          {!preview && !cameraActive && (
            <div className="flex flex-col items-center gap-6">
              <div className="rounded-2xl bg-white/5 p-16 ring-1 ring-white/10 w-full max-w-md">
                <div className="text-center">
                  <div className="text-4xl mb-3">📷</div>
                  <div className="text-white/60">Take a photo or upload an image</div>
                  <div className="text-xs text-white/40 mt-2">AI will analyze your expression and surroundings</div>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={startCamera}
                  className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100 hover:scale-105"
                >
                  📸 Use Camera
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-full bg-white/10 px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15 hover:scale-105"
                >
                  📁 Upload Image
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          )}

          {/* Camera active - show video feed */}
          {cameraActive && !preview && (
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden ring-1 ring-white/10">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full aspect-video object-cover bg-black"
                />
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3">
                  <button
                    onClick={capturePhoto}
                    className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg transition hover:bg-slate-100 hover:scale-105"
                  >
                    📸 Capture
                  </button>
                  <button
                    onClick={() => { stopCamera(); handleReset(); }}
                    className="rounded-full bg-black/50 backdrop-blur px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/20 transition hover:bg-black/70"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Preview captured/uploaded image */}
          {preview && !result && (
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden ring-1 ring-white/10">
                <img src={preview} alt="Preview" className="w-full aspect-video object-cover" />
              </div>
              <div className="flex justify-center gap-3">
                <button
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="rounded-full bg-gradient-to-r from-violet-500 to-purple-600 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition hover:shadow-violet-500/40 hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {analyzing ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin">🔄</span> Analyzing with AI...
                    </span>
                  ) : (
                    '✨ Analyze with Gemini'
                  )}
                </button>
                <button
                  onClick={handleReset}
                  disabled={analyzing}
                  className="rounded-full bg-white/10 px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15 disabled:opacity-60"
                >
                  Retake
                </button>
              </div>
            </div>
          )}

          {/* Analysis Result */}
          {result && (
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden ring-1 ring-white/10">
                <img src={preview} alt="Analyzed" className="w-full aspect-video object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="text-6xl mb-2">{getMoodInfo(result.analysis).emoji}</div>
                </div>
              </div>
              
              <div className="rounded-2xl bg-gradient-to-br from-white/10 to-white/5 p-6 ring-1 ring-white/10">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-xs text-white/50 uppercase tracking-wider">Mood Detected</div>
                    <div className={`text-2xl font-bold capitalize ${getMoodInfo(result.analysis).color}`}>
                      {getMoodInfo(result.analysis).mood}
                    </div>
                  </div>
                  <div className={`rounded-full px-4 py-2 text-sm font-semibold ${
                    result.status === 'safe'
                      ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30'
                      : result.status === 'unsafe'
                        ? 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/30'
                        : 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/30'
                  }`}>
                    {result.status === 'safe' ? '✓ ' + text.safe : result.status === 'unsafe' ? '⚠ ' + text.unsafe : '! ' + text.caution}
                  </div>
                </div>
                
                {result.analysis?.confidence && (
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-white/50 mb-1">
                      <span>Confidence</span>
                      <span>{Math.round(result.analysis.confidence * 100)}%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full transition-all duration-500"
                        style={{ width: `${result.analysis.confidence * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                {result.analysis?.details?.reasoning && (
                  <div className="text-sm text-white/60 bg-white/5 rounded-xl p-3 mb-4">
                    {result.analysis.details.reasoning}
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="flex-1 rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
                  >
                    ✓ Done
                  </button>
                  <button
                    onClick={handleReset}
                    className="rounded-full bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15"
                  >
                    New {text.checkin}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
