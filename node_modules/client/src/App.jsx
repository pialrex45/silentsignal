import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { ProtectedRoute } from './components/ProtectedRoute'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { SignupPage } from './pages/SignupPage'
import { OnboardingWizard } from './pages/OnboardingWizard'
import { DashboardPage } from './pages/DashboardPage'
import { OrgDashboardPage } from './pages/OrgDashboardPage'
import { CameraCheckinPage } from './pages/CameraCheckinPage'
import { MusicCheckinPage } from './pages/MusicCheckinPage'
import { CovertCheckinPage } from './pages/CovertCheckinPage'
import { InboxPage } from './pages/InboxPage'
import { ResourcesPage } from './pages/ResourcesPage'
import { ExportPage } from './pages/ExportPage'
import { GamesPage } from './pages/GamesPage'
import { ShapeBalanceGame } from './pages/ShapeBalanceGame'
import { SilentSignalsGame } from './pages/SilentSignalsGame'

export default function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <OnboardingWizard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/org/dashboard"
            element={
              <ProtectedRoute>
                <OrgDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkin/camera"
            element={
              <ProtectedRoute>
                <CameraCheckinPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkin/music"
            element={
              <ProtectedRoute>
                <MusicCheckinPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkin/covert"
            element={
              <ProtectedRoute>
                <CovertCheckinPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inbox"
            element={
              <ProtectedRoute>
                <InboxPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resources"
            element={
              <ProtectedRoute>
                <ResourcesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/export"
            element={
              <ProtectedRoute>
                <ExportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/games"
            element={
              <ProtectedRoute>
                <GamesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/games/shape-balance"
            element={
              <ProtectedRoute>
                <ShapeBalanceGame />
              </ProtectedRoute>
            }
          />
          <Route
            path="/games/silent-signals"
            element={
              <ProtectedRoute>
                <SilentSignalsGame />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  )
}
