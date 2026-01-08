import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import path from 'path'
import { fileURLToPath } from 'url'

// Routes
import authRoutes from './routes/authRoutes.js'
import profileRoutes from './routes/profileRoutes.js'
import checkinRoutes from './routes/checkinRoutes.js'
import connectionRoutes from './routes/connectionRoutes.js'
import signalRoutes from './routes/signalRoutes.js'
import alertRoutes from './routes/alertRoutes.js'
import resourceRoutes from './routes/resourceRoutes.js'
import exportRoutes from './routes/exportRoutes.js'

// Middlewares
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js'

const app = express()

// CORS configuration
app.use(
  cors({
    origin: ['http://localhost:5173'],
    credentials: true,
  })
)

// Body parsing
app.use(express.json())
app.use(cookieParser())

// Static: serve uploaded files
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const uploadsDir = path.join(__dirname, '../uploads')
app.use('/uploads', express.static(uploadsDir))

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

// Base route helper
app.get('/', (_req, res) => {
  res.json({
    ok: true,
    message: 'SilentSignal API running. Use /api/... endpoints.',
    docs: [
      '/api/health',
      '/api/auth/login',
      '/api/auth/register',
      '/api/auth/me',
      '/api/profile/me',
      '/api/checkins/recent',
    ],
  })
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/checkins', checkinRoutes)
app.use('/api/connections', connectionRoutes)
app.use('/api/signals', signalRoutes)
app.use('/api/alerts', alertRoutes)
app.use('/api/resources', resourceRoutes)
app.use('/api/export', exportRoutes)

// Error handling
app.use(notFoundHandler)
app.use(errorHandler)

const port = Number(process.env.PORT || 4000)

app.listen(port, () => {
  console.log(`SilentSignal API listening on http://localhost:${port}`)
})
