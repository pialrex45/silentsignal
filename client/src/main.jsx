import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { AuthProvider } from './lib/useAuth.jsx'
import { SafeModeProvider } from './lib/useSafeMode.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <SafeModeProvider>
        <App />
      </SafeModeProvider>
    </AuthProvider>
  </StrictMode>
)
