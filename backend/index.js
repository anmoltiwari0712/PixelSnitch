import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import analyzeRouter from './routes/analyze.js'
import historyRouter from './routes/history.js'
import statusRouter from './routes/status.js'

const app = express()
const PORT = process.env.PORT || 3001
const ANALYZE_RATE_LIMIT_WINDOW_MS = Number(process.env.ANALYZE_RATE_LIMIT_WINDOW_MS || 3600000)
const ANALYZE_RATE_LIMIT_MAX = Number(process.env.ANALYZE_RATE_LIMIT_MAX || 20)
const ANALYZE_DAILY_CAP_WINDOW_MS = Number(process.env.ANALYZE_DAILY_CAP_WINDOW_MS || 86400000)
const ANALYZE_DAILY_CAP_MAX = Number(process.env.ANALYZE_DAILY_CAP_MAX || 150)

const analyzeLimiter = rateLimit({
  windowMs: ANALYZE_RATE_LIMIT_WINDOW_MS,
  max: ANALYZE_RATE_LIMIT_MAX,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: 'Rate limit exceeded for analysis requests. Please try again later.',
  },
})

const analyzeDailyCapLimiter = rateLimit({
  windowMs: ANALYZE_DAILY_CAP_WINDOW_MS,
  max: ANALYZE_DAILY_CAP_MAX,
  // Single global bucket for all requests to protect daily billing usage.
  keyGenerator: () => 'global-analyze-cap',
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: 'Daily analysis limit reached. Please try again tomorrow.',
  },
})


app.use(cors())
app.use(express.json())

app.use('/api/analyze', analyzeDailyCapLimiter, analyzeLimiter, analyzeRouter)
app.use('/api/history', historyRouter)
app.use('/api/status', statusRouter)

app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`)
})
