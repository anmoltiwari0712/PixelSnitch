import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'

import analyzeRouter from './routes/analyze.js'
import historyRouter from './routes/history.js'
import statusRouter from './routes/status.js'

const app = express()

// Render provides its own PORT
const PORT = process.env.PORT || 3001

// Rate limiting configs (can be overridden via env)
const ANALYZE_RATE_LIMIT_WINDOW_MS = Number(process.env.ANALYZE_RATE_LIMIT_WINDOW_MS || 3600000) // 1 hour
const ANALYZE_RATE_LIMIT_MAX = Number(process.env.ANALYZE_RATE_LIMIT_MAX || 20)

const ANALYZE_DAILY_CAP_WINDOW_MS = Number(process.env.ANALYZE_DAILY_CAP_WINDOW_MS || 86400000) // 24 hours
const ANALYZE_DAILY_CAP_MAX = Number(process.env.ANALYZE_DAILY_CAP_MAX || 150)


// CORS protection (only allow your frontend)
app.use(
  cors({
    origin: [
      'http://localhost:5173', // local dev
      'https://pixelsnitch.vercel.app', // production frontend
    ],
  })
)

// Prevent large payload abuse
app.use(express.json({ limit: '100kb' }))


// Per-IP rate limit (protect against spam)
const analyzeLimiter = rateLimit({
  windowMs: ANALYZE_RATE_LIMIT_WINDOW_MS,
  max: ANALYZE_RATE_LIMIT_MAX,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: 'Rate limit exceeded for analysis requests. Please try again later.',
  },
})


// Global daily limit (protect Gemini billing)
const analyzeDailyCapLimiter = rateLimit({
  windowMs: ANALYZE_DAILY_CAP_WINDOW_MS,
  max: ANALYZE_DAILY_CAP_MAX,
  keyGenerator: () => 'global-analyze-cap',
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: 'Daily analysis limit reached. Please try again tomorrow.',
  },
})


// Routes
app.use('/api/analyze', analyzeDailyCapLimiter, analyzeLimiter, analyzeRouter)
app.use('/api/history', historyRouter)
app.use('/api/status', statusRouter)


// Root route for Render health check
app.get('/', (req, res) => {
  res.send('PixelSnitch backend is running 🚀')
})


// Start server
app.listen(PORT, () => {
  console.log(`✅ Backend running on port ${PORT}`)
})