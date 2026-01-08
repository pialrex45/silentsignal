import { createContext, useContext, useState, useMemo } from 'react'

const SafeModeContext = createContext(null)

export function SafeModeProvider({ children }) {
  const [safeMode, setSafeMode] = useState(false)

  const text = useMemo(
    () => ({
      appName: safeMode ? 'Wellness' : 'SilentSignal',
      dashboard: safeMode ? 'Wellness Hub' : 'Dashboard',
      checkin: safeMode ? 'Wellness Check' : 'Check-in',
      signals: safeMode ? 'Messages' : 'Signals',
      alerts: safeMode ? 'Reminders' : 'Alerts',
      resources: safeMode ? 'Support' : 'Resources',
      safety: safeMode ? 'wellness' : 'safety',
      safe: safeMode ? 'well' : 'safe',
      unsafe: safeMode ? 'needs attention' : 'unsafe',
      caution: safeMode ? 'monitor' : 'caution',
    }),
    [safeMode]
  )

  const value = useMemo(
    () => ({
      safeMode,
      setSafeMode,
      text,
    }),
    [safeMode, text]
  )

  return <SafeModeContext.Provider value={value}>{children}</SafeModeContext.Provider>
}

export function useSafeMode() {
  const ctx = useContext(SafeModeContext)
  if (!ctx) {
    throw new Error('useSafeMode must be used within <SafeModeProvider>')
  }
  return ctx
}
