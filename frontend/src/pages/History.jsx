import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useErrorPopup } from '../components/ErrorPopupProvider.jsx'
import API_URL from '../config.js'
import { ApiError, classifyError } from '../utils/errorUtils.js'
import './styles/History.css'

function getScoreLabel(score) {
  if (score >= 75) return 'Strong'
  if (score >= 50) return 'Needs work'
  return 'Critical'
}

function getHostname(url) {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

export default function History() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { showError } = useErrorPopup()

  useEffect(() => {
    fetch(`${API_URL}/api/history`)
      .then(async r => {
        if (!r.ok) throw new ApiError(r.status, await r.text())
        return r.json()
      })
      .then(data => setHistory(Array.isArray(data) ? data : []))
      .catch(err => {
        setHistory([])
        showError(classifyError(err, 'Could not load review history.'))
      })
      .finally(() => setLoading(false))
  }, [showError])

  const avgScore = history.length
    ? Math.round(history.reduce((sum, item) => sum + (item.score || 0), 0) / history.length)
    : 0

  const strongCount = history.filter(item => item.score >= 75).length
  const lowCount = history.filter(item => item.score < 50).length

  if (loading) {
    return (
      <section className="history-page">
        <div className="history-head">
          <h1 className="history-title">Review History</h1>
          <p className="history-sub">Loading your latest UX audits...</p>
        </div>
      </section>
    )
  }

  return (
    <section className="history-page">
      <div className="history-head">
        <h1 className="history-title">Review History</h1>
        <p className="history-sub">
          Track past UX scans, compare quality over time, and reopen any report instantly.
        </p>
      </div>

      {history.length > 0 && (
        <div className="history-stats">
          <div className="history-stat">
            <span className="history-stat-value">{history.length}</span>
            <span className="history-stat-label">Total reviews</span>
          </div>
          <div className="history-stat">
            <span className="history-stat-value">{avgScore}</span>
            <span className="history-stat-label">Average score</span>
          </div>
          <div className="history-stat">
            <span className="history-stat-value">{strongCount}</span>
            <span className="history-stat-label">Strong pages</span>
          </div>
          <div className="history-stat">
            <span className="history-stat-value">{lowCount}</span>
            <span className="history-stat-label">Critical pages</span>
          </div>
        </div>
      )}

      {!history.length ? (
        <div className="history-empty">
          <h2>No reviews yet</h2>
          <p>Start by scanning your first URL. Your audit history and score trends will appear here.</p>
          <button className="history-empty-btn" onClick={() => navigate('/')}>Analyze a website</button>
        </div>
      ) : (
        <div className="history-list">
          {history.map(r => (
            <article key={r.id} className="history-card" onClick={() => navigate(`/review/${r.id}`)}>
              <div
                className="history-score"
                style={{ color: r.score >= 75 ? '#22c55e' : r.score >= 50 ? '#f59e0b' : '#f87171' }}
              >
                {r.score}
              </div>
              <div className="history-info">
                <div className="history-url-row">
                  <p className="history-url">{r.url}</p>
                  <span className="history-badge">{getScoreLabel(r.score)}</span>
                </div>
                <p className="history-meta">
                  {getHostname(r.url)} • {new Date(r.date).toLocaleString()}
                </p>
              </div>
              <span className="history-arrow">View →</span>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
