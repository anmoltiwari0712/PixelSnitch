import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useErrorPopup } from '../components/ErrorPopupProvider.jsx'
import ScoreCard from '../components/ScoreCard.jsx'
import CategoryGroup from '../components/CategoryGroup.jsx'
import IssueModal from '../components/Modal.jsx'
import API_URL from '../config.js'
import { ApiError, classifyError } from '../utils/errorUtils.js'
import './styles/Review.css'

function categoryScore(issues) {
  const penalty = issues.reduce((acc, i) =>
    acc + (i.severity === 'high' ? 25 : i.severity === 'medium' ? 12 : 5), 0)
  return Math.max(0, 100 - penalty)
}

export default function Review() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [review, setReview] = useState(null)
  const [error, setError] = useState('')
  const [activeModal, setActiveModal] = useState(null)
  const { showError } = useErrorPopup()

  useEffect(() => {
    let cancelled = false

    async function loadReview() {
      try {
        const res = await fetch(`${API_URL}/api/history/${id}`)
        if (!res.ok) throw new ApiError(res.status, await res.text())
        const data = await res.json()
        if (!cancelled) setReview(data)
      } catch (err) {
        const parsed = classifyError(err, 'Unable to load this review.')
        showError(parsed)
        if (!cancelled) setError(parsed.message)
      }
    }

    loadReview()
    return () => { cancelled = true }
  }, [id, showError])

  if (error) return <p className="review-error">{error}</p>
  if (!review) return (
    <div className="review-loading">
      <div className="review-spinner" />
      <p>Loading report...</p>
    </div>
  )

  const issues = review.issues || []

  const grouped = issues.reduce((acc, issue) => {
    acc[issue.category] = acc[issue.category] || []
    acc[issue.category].push(issue)
    return acc
  }, {})

  const hostname = (() => {
    try {
      return new URL(review.url).hostname
    } catch {
      return review.url
    }
  })()

  const highCount = issues.filter(i => i.severity === 'high').length
  const mediumCount = issues.filter(i => i.severity === 'medium').length
  const lowCount = issues.filter(i => i.severity === 'low').length
  const riskIndex = Math.min(100, Math.round((highCount * 16) + (mediumCount * 8) + (lowCount * 3)))

  const categoryStats = Object.entries(grouped)
    .map(([category, categoryIssues]) => ({
      category,
      count: categoryIssues.length,
      score: categoryScore(categoryIssues),
    }))
    .sort((a, b) => a.score - b.score)

  const weakestArea = categoryStats[0]
  const strongestArea = [...categoryStats].sort((a, b) => b.score - a.score)[0]

  const totalIssues = issues.length || 1
  const highPct = Math.round((highCount / totalIssues) * 100)
  const medPct = Math.round((mediumCount / totalIssues) * 100)
  const lowPct = Math.round((lowCount / totalIssues) * 100)

  return (
    <div className="review-root">
      <div className="review-topbar">
        <button className="review-back" onClick={() => navigate(-1)}>← Back</button>
        <span className="review-chip">Audit Dashboard</span>
      </div>

      <header className="review-head">
        <h1>UX Investigation Report</h1>
        <p>
          Deep scan for <strong>{hostname}</strong>. Prioritized findings are organized below by category and impact.
        </p>
      </header>

      <section className="review-analytics">
        <div className="analytics-kpis">
          <article className="analytics-kpi">
            <p className="kpi-label">Total issues</p>
            <p className="kpi-value">{issues.length}</p>
          </article>
          <article className="analytics-kpi">
            <p className="kpi-label">High severity</p>
            <p className="kpi-value danger">{highCount}</p>
          </article>
          <article className="analytics-kpi">
            <p className="kpi-label">Risk index</p>
            <p className="kpi-value warn">{riskIndex}</p>
          </article>
          <article className="analytics-kpi">
            <p className="kpi-label">Categories scanned</p>
            <p className="kpi-value">{Object.keys(grouped).length}</p>
          </article>
        </div>

        <div className="analytics-side">
          <div className="analytics-severity">
            <p className="analytics-title">Severity distribution</p>
            <div className="severity-track">
              <span className="sev-high" style={{ width: `${highPct}%` }} />
              <span className="sev-medium" style={{ width: `${medPct}%` }} />
              <span className="sev-low" style={{ width: `${lowPct}%` }} />
            </div>
            <div className="severity-legend">
              <span>High {highPct}%</span>
              <span>Medium {medPct}%</span>
              <span>Low {lowPct}%</span>
            </div>
          </div>

          <div className="analytics-categories">
            <p className="analytics-title">Category pulse</p>
            {categoryStats.slice(0, 4).map(item => (
              <div key={item.category} className="category-pulse-row">
                <span>{item.category}</span>
                <div className="pulse-track">
                  <span className="pulse-fill" style={{ width: `${item.score}%` }} />
                </div>
                <b>{item.score}</b>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ScoreCard
        score={review.score}
        url={review.url}
        date={review.date}
        issues={issues}
      />

      <section className="review-summary-card">
        <p className="review-summary">{review.summary}</p>
        <div className="review-insight-row">
          <span>Weakest area: {weakestArea?.category || 'N/A'}</span>
          <span>Strongest area: {strongestArea?.category || 'N/A'}</span>
        </div>
      </section>

      <h2 className="review-grid-title">
        Category Breakdown <span>— click any card for details</span>
      </h2>

      <div className="review-grid">
        {Object.entries(grouped).map(([category, issues]) => (
          <CategoryGroup
            key={category}
            category={category}
            issues={issues}
            onCardClick={setActiveModal}
          />
        ))}
      </div>

      {activeModal && (
        <IssueModal {...activeModal} onClose={() => setActiveModal(null)} />
      )}
    </div>
  )
}
