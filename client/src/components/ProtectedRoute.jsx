import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/useAuth'

export function ProtectedRoute({ children }) {
  const location = useLocation()
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="mx-auto mt-16 max-w-md rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
        <div className="text-sm text-white/70">Loading your session…</div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}
