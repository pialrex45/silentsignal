import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/useAuth'
import { AvatarPicker } from '../components/AvatarPicker'

export function SignupPage() {
  const navigate = useNavigate()
  const { signup } = useAuth()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirm_password: '',
    first_name: '',
    last_name: '',
    phone: '',
    date_of_birth: '',
    address: '',
    account_type: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [avatarChoice, setAvatarChoice] = useState({ mode: 'none', avatar_url: '', avatar_image: '' })

  function handleChange(e) {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError('')
  }

  function validateForm() {
    if (!formData.account_type) {
      setError('Please select how you will use SilentSignal')
      return false
    }
    if (!formData.first_name.trim()) {
      setError('First name is required')
      return false
    }
    if (!formData.last_name.trim()) {
      setError('Last name is required')
      return false
    }
    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match')
      return false
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters')
      return false
    }
    return true
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError('')

    if (!validateForm()) {
      return
    }

    setSubmitting(true)
    try {
      const payload = { ...formData }
      if (avatarChoice.mode === 'avatar' && avatarChoice.avatar_url) {
        payload.avatar_url = avatarChoice.avatar_url
      } else if (avatarChoice.mode === 'camera' && avatarChoice.avatar_image) {
        payload.avatar_image = avatarChoice.avatar_image
      }
      const res = await signup(payload)
      navigate('/login', { replace: true, state: { message: res?.message || 'Account created. Please login.' } })
    } catch (err) {
      setError(err.message || 'Signup failed')
    } finally {
      setSubmitting(false)
    }
  }

  function selectAvatarImage(pngDataUrl) {
    setAvatarChoice({ mode: 'avatar', avatar_url: '', avatar_image: pngDataUrl })
  }

  function clearAvatar() {
    setAvatarChoice({ mode: 'none', avatar_url: '', avatar_image: '' })
  }

  return (
    <section className="mx-auto mt-10 max-w-2xl">
      <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
        <h2 className="text-2xl font-semibold tracking-tight">Create your account</h2>
        <p className="mt-1 text-sm text-white/70">Join SilentSignal and start your journey</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {/* Account Type Selection */}
          <div className="rounded-2xl bg-gradient-to-br from-violet-500/10 via-purple-500/5 to-pink-500/10 p-5 ring-1 ring-white/10">
            <label className="text-sm font-semibold text-white">How will you use SilentSignal? *</label>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {/* Individual User Option */}
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, account_type: 'USER' }))}
                className={`group relative flex flex-col items-center gap-3 rounded-2xl p-5 text-left transition-all duration-300 ${
                  formData.account_type === 'USER'
                    ? 'bg-gradient-to-br from-violet-500/30 to-purple-600/30 ring-2 ring-violet-400 shadow-lg shadow-violet-500/20'
                    : 'bg-white/5 ring-1 ring-white/10 hover:bg-white/10 hover:ring-white/20'
                }`}
              >
                <div className={`h-14 w-14 rounded-2xl flex items-center justify-center transition-all ${
                  formData.account_type === 'USER'
                    ? 'bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg'
                    : 'bg-white/10 group-hover:bg-white/15'
                }`}>
                  <span className="text-2xl">👤</span>
                </div>
                <div className="text-center">
                  <div className={`font-semibold ${formData.account_type === 'USER' ? 'text-white' : 'text-white/80'}`}>
                    Individual User
                  </div>
                  <div className="mt-1 text-xs text-white/50">Personal safety & check-ins</div>
                </div>
                {formData.account_type === 'USER' && (
                  <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-violet-500 flex items-center justify-center ring-2 ring-slate-950">
                    <span className="text-xs">✓</span>
                  </div>
                )}
              </button>

              {/* Organization Option */}
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, account_type: 'ORG' }))}
                className={`group relative flex flex-col items-center gap-3 rounded-2xl p-5 text-left transition-all duration-300 ${
                  formData.account_type === 'ORG'
                    ? 'bg-gradient-to-br from-emerald-500/30 to-teal-600/30 ring-2 ring-emerald-400 shadow-lg shadow-emerald-500/20'
                    : 'bg-white/5 ring-1 ring-white/10 hover:bg-white/10 hover:ring-white/20'
                }`}
              >
                <div className={`h-14 w-14 rounded-2xl flex items-center justify-center transition-all ${
                  formData.account_type === 'ORG'
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg'
                    : 'bg-white/10 group-hover:bg-white/15'
                }`}>
                  <span className="text-2xl">🏢</span>
                </div>
                <div className="text-center">
                  <div className={`font-semibold ${formData.account_type === 'ORG' ? 'text-white' : 'text-white/80'}`}>
                    Organization
                  </div>
                  <div className="mt-1 text-xs text-white/50">Team wellness monitoring</div>
                </div>
                {formData.account_type === 'ORG' && (
                  <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-emerald-500 flex items-center justify-center ring-2 ring-slate-950">
                    <span className="text-xs">✓</span>
                  </div>
                )}
              </button>
            </div>
            <p className="mt-3 text-center text-xs text-white/40 italic">
              🔒 Organization mode shows patterns, not people.
            </p>
          </div>

          {/* Avatar Section */}
          <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 overflow-hidden rounded-full ring-1 ring-white/10">
                  {avatarChoice.mode === 'avatar' && avatarChoice.avatar_url ? (
                    <img src={avatarChoice.avatar_url} alt="avatar" className="h-full w-full object-cover" />
                  ) : avatarChoice.mode === 'camera' && avatarChoice.avatar_image ? (
                    <img src={avatarChoice.avatar_image} alt="avatar" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-white/10 text-white/50">?
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-sm font-medium">Profile Photo (optional)</div>
                  <div className="text-xs text-white/60">Use camera or pick an avatar</div>
                </div>
              </div>
              {avatarChoice.mode !== 'none' && (
                <button type="button" onClick={clearAvatar} className="rounded-xl px-3 py-2 text-xs font-medium text-white/80 ring-1 ring-white/15 hover:bg-white/10">
                  Remove
                </button>
              )}
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <CameraPicker onCapture={(dataUrl) => setAvatarChoice({ mode: 'camera', avatar_url: '', avatar_image: dataUrl })} />
              <AvatarPicker onSelect={(item) => selectAvatarImage(item.png)} />
            </div>
          </div>
          {/* Name Fields */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-white/70">First Name *</label>
              <input
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                type="text"
                autoComplete="given-name"
                required
                className="mt-1 w-full rounded-2xl bg-white/5 px-4 py-3 text-sm text-white ring-1 ring-white/10 outline-none placeholder:text-white/30 focus:ring-white/25"
                placeholder="John"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-white/70">Last Name (Surname) *</label>
              <input
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                type="text"
                autoComplete="family-name"
                required
                className="mt-1 w-full rounded-2xl bg-white/5 px-4 py-3 text-sm text-white ring-1 ring-white/10 outline-none placeholder:text-white/30 focus:ring-white/25"
                placeholder="Doe"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="text-xs font-medium text-white/70">Email *</label>
            <input
              name="email"
              value={formData.email}
              onChange={handleChange}
              type="email"
              autoComplete="email"
              required
              className="mt-1 w-full rounded-2xl bg-white/5 px-4 py-3 text-sm text-white ring-1 ring-white/10 outline-none placeholder:text-white/30 focus:ring-white/25"
              placeholder="you@example.com"
            />
          </div>

          {/* Password Fields */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-white/70">Password *</label>
              <input
                name="password"
                value={formData.password}
                onChange={handleChange}
                type="password"
                autoComplete="new-password"
                required
                className="mt-1 w-full rounded-2xl bg-white/5 px-4 py-3 text-sm text-white ring-1 ring-white/10 outline-none placeholder:text-white/30 focus:ring-white/25"
                placeholder="At least 8 characters"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-white/70">Confirm Password *</label>
              <input
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                type="password"
                autoComplete="new-password"
                required
                className="mt-1 w-full rounded-2xl bg-white/5 px-4 py-3 text-sm text-white ring-1 ring-white/10 outline-none placeholder:text-white/30 focus:ring-white/25"
                placeholder="Re-enter password"
              />
            </div>
          </div>

          {/* Contact Info */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-white/70">Phone Number</label>
              <input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                type="tel"
                autoComplete="tel"
                className="mt-1 w-full rounded-2xl bg-white/5 px-4 py-3 text-sm text-white ring-1 ring-white/10 outline-none placeholder:text-white/30 focus:ring-white/25"
                placeholder="+1 (555) 123-4567"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-white/70">Date of Birth</label>
              <input
                name="date_of_birth"
                value={formData.date_of_birth}
                onChange={handleChange}
                type="date"
                autoComplete="bday"
                className="mt-1 w-full rounded-2xl bg-white/5 px-4 py-3 text-sm text-white ring-1 ring-white/10 outline-none placeholder:text-white/30 focus:ring-white/25"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="text-xs font-medium text-white/70">Address</label>
            <input
              name="address"
              value={formData.address}
              onChange={handleChange}
              type="text"
              autoComplete="street-address"
              className="mt-1 w-full rounded-2xl bg-white/5 px-4 py-3 text-sm text-white ring-1 ring-white/10 outline-none placeholder:text-white/30 focus:ring-white/25"
              placeholder="123 Main St, City, State, ZIP"
            />
          </div>

          {error ? (
            <div className="rounded-2xl bg-rose-500/10 p-3 text-sm text-rose-200 ring-1 ring-rose-500/20">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100 disabled:opacity-60"
          >
            {submitting ? 'Creating…' : 'Create Account'}
          </button>
        </form>

        <p className="mt-5 text-sm text-white/70">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-white hover:underline">
            Login
          </Link>
        </p>
      </div>
    </section>
  )
}

function CameraPicker({ onCapture }) {
  const [open, setOpen] = useState(false)
  const [stream, setStream] = useState(null)
  const [camError, setCamError] = useState('')
  const [ready, setReady] = useState(false)
  const [devices, setDevices] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [checking, setChecking] = useState(false)

  async function listCameras() {
    try {
      const all = await navigator.mediaDevices.enumerateDevices()
      const cams = all.filter((d) => d.kind === 'videoinput')
      setDevices(cams)
      if (!selectedId && cams[0]?.deviceId) setSelectedId(cams[0].deviceId)
      return cams
    } catch {
      return []
    }
  }

  async function startCamera() {
    setCamError('')
    setReady(false)
    try {
      const cams = await listCameras()
      let constraints
      if (selectedId) {
        constraints = { video: { deviceId: { exact: selectedId } } }
      } else if (cams[0]) {
        constraints = { video: { deviceId: { exact: cams[0].deviceId } } }
      } else {
        constraints = { video: { facingMode: { ideal: 'user' } } }
      }
      let s = await navigator.mediaDevices.getUserMedia(constraints)
      setStream(s)
      setOpen(true)
      // Attach once modal is open and element exists
      setTimeout(() => {
        const v = document.getElementById('signup-camera-video')
        if (v) {
          v.muted = true
          v.playsInline = true
          v.autoplay = true
          v.srcObject = s
          const play = () => v.play().then(() => setReady(true)).catch(() => {})
          if (v.readyState >= 2) play()
          else v.onloadedmetadata = play
        }
      }, 0)
      // If black after timeout, surface guidance
      setChecking(true)
      setTimeout(() => {
        const v = /** @type {HTMLVideoElement|null} */(document.getElementById('signup-camera-video'))
        const vw = v?.videoWidth || 0
        const vh = v?.videoHeight || 0
        if (vw === 0 || vh === 0) {
          setCamError('No video frames. Try switching camera, closing apps (Zoom/Teams), or click Retry.')
          setReady(false)
        }
        setChecking(false)
      }, 2500)
    } catch (e) {
      setCamError('Camera access denied or unavailable.')
    }
  }

  function stopCamera() {
    try {
      stream?.getTracks?.().forEach((t) => t.stop())
    } finally {
      setStream(null)
      setReady(false)
    }
  }

  function handleCapture() {
    const v = /** @type {HTMLVideoElement|null} */(document.getElementById('signup-camera-video'))
    if (!v || !ready) return
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    const vw = v.videoWidth || size
    const vh = v.videoHeight || size
    const min = Math.min(vw, vh)
    const sx = (vw - min) / 2
    const sy = (vh - min) / 2
    ctx.drawImage(v, sx, sy, min, min, 0, 0, size, size)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9)
    onCapture?.(dataUrl)
    setOpen(false)
    stopCamera()
  }

  function handleClose() {
    setOpen(false)
    stopCamera()
  }

  async function handleDeviceChange(e) {
    const id = e.target.value
    setSelectedId(id)
    if (open) {
      stopCamera()
      await startCamera()
    }
  }

  async function handleRetry() {
    stopCamera()
    await startCamera()
  }

  return (
    <div className="w-44">
      <div className="text-xs font-medium text-white/70 mb-2">Use Camera</div>
      <button
        type="button"
        onClick={startCamera}
        className="w-full rounded-xl bg-white/10 px-3 py-2 text-xs font-medium text-white ring-1 ring-white/15 hover:bg-white/15"
      >
        Open Camera
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 p-4 ring-1 ring-white/10">
            <div className="text-sm font-medium text-white/80 mb-2">Position your face</div>
            <div className="mb-2 flex items-center gap-2">
              <label className="text-xs text-white/70">Device</label>
              <select value={selectedId} onChange={handleDeviceChange} className="flex-1 rounded-md bg-white/10 px-2 py-1 text-xs text-white ring-1 ring-white/15">
                {devices.length === 0 ? (
                  <option value="">Default camera</option>
                ) : (
                  devices.map((d, i) => (
                    <option key={d.deviceId || i} value={d.deviceId}>{d.label || `Camera ${i+1}`}</option>
                  ))
                )}
              </select>
              <button type="button" onClick={handleRetry} className="rounded-md bg-white/10 px-2 py-1 text-xs text-white ring-1 ring-white/15 hover:bg-white/15">Retry</button>
            </div>
            <div className="aspect-square w-full overflow-hidden rounded-xl bg-black">
              <video id="signup-camera-video" playsInline muted className="h-full w-full object-cover" />
            </div>
            {camError && (
              <div className="mt-2 rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-200 ring-1 ring-rose-500/20">{camError}</div>
            )}
            <div className="mt-3 flex justify-end gap-2">
              <button type="button" onClick={handleClose} className="rounded-xl px-3 py-2 text-xs text-white/80 ring-1 ring-white/15 hover:bg-white/10">Cancel</button>
              <button type="button" onClick={handleCapture} disabled={!ready} className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-900 disabled:opacity-60">Capture</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
