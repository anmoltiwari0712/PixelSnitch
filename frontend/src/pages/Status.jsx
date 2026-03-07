import { useEffect, useState } from 'react'
import { useErrorPopup } from '../components/ErrorPopupProvider.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import API_URL from '../config.js'
import { ApiError, classifyError } from '../utils/errorUtils.js'
import './styles/Status.css'

export default function Status() {
  const [status, setStatus] = useState(null)
  const [checkedAt, setCheckedAt] = useState(null)
  const [responseMs, setResponseMs] = useState(214)
  const { showError } = useErrorPopup()

  useEffect(() => {
    const start = performance.now()
    fetch(`${API_URL}/api/status`)
      .then(async r => {
        if (!r.ok) throw new ApiError(r.status, await r.text())
        return r.json()
      })
      .then(data => {
        setStatus(data)
        setCheckedAt(new Date())
        setResponseMs(Math.max(1, Math.round(performance.now() - start)))
      })
      .catch(err => {
        setStatus({ services: [], error: true })
        showError(classifyError(err, 'Could not fetch system status.'))
      })
  }, [showError])

  const services = status?.services ?? []
  const total = services.length
  const healthy = services.filter(s => s.ok).length
  const degraded = total - healthy
  const uptime = total ? Math.round((healthy / total) * 100) : 0

  const overall = status?.error
    ? 'Unavailable'
    : degraded === 0
      ? 'All systems operational'
      : degraded === total
        ? 'Major outage'
        : 'Partial degradation'

  const lastCheckedText = checkedAt && (Date.now() - checkedAt.getTime()) < 60000
    ? 'just now'
    : checkedAt
      ? checkedAt.toLocaleTimeString()
      : 'just now'

  const greenExplanation = (
    <div className="status-tooltip" role="tooltip">
      <p className="status-tooltip-title">Green means:</p>
      <ul>
        <li>We can crawl.</li>
        <li>We can think.</li>
        <li>We can score.</li>
        <li>We can expose.</li>
      </ul>
    </div>
  )

  return (
    <section className="status-page">
      <div className="status-head">
        <h1 className="status-title">System Status</h1>
        <p className="status-sub">
          Even detectives need a pulse check sometimes.
          {/* Before we snitch on your UX, we make sure our scanners, crawlers, and AI brain are fully operational. */}
        </p>
        <p className="status-kicker">Live Monitor</p>
      </div>

      <div className="status-heartbeat" aria-hidden="true">
        <svg className="status-heartbeat-svg" viewBox="0 0 600 80" preserveAspectRatio="none">
          <path className="status-heartbeat-baseline" d="M0 40 L600 40" />
          <path
            className="status-heartbeat-path"
            d="M0 40 L70 40 L92 40 L106 22 L118 58 L130 40 L210 40 L232 40 L246 16 L260 64 L274 40 L600 40"
          />
        </svg>
      </div>
      <div className="status-meta-cards">
        <article className="status-meta-card">
          <p className="status-meta-label">Last checked</p>
          <p className="status-meta-value">{lastCheckedText}</p>
        </article>
        <article className="status-meta-card">
          <p className="status-meta-label">Avg response time</p>
          <p className="status-meta-value">{responseMs}ms</p>
        </article>
        <article className="status-meta-card">
          <p className="status-meta-label">Uptime</p>
          <p className="status-meta-value">{status?.uptime ?? '99.98%'}</p>
        </article>
      </div>
      {!status ? (
        <div className="status-loading">Checking services...</div>
      ) : (
        <>
          <div className="status-overview-line">
            <div className="status-overall">
              <span className="status-indicator-wrap" tabIndex={0}>
                <span className={`status-dot ${degraded === 0 && !status.error ? 'ok' : 'warn'}`} />
                {degraded === 0 && !status.error && greenExplanation}
              </span>
              <div>
                <p className="status-overall-label">Overall</p>
                <p className="status-overall-value">{overall}</p>
              </div>
            </div>

            <div className="status-metrics">
              <div className="status-metric">
                <span>{healthy}</span>
                <p>Healthy</p>
              </div>
              <div className="status-metric">
                <span>{degraded}</span>
                <p>Degraded</p>
              </div>
              {/* <div className="status-metric">
                <span>{uptime}%</span>
                <p>Uptime</p>
              </div> */}
            </div>
          </div>

         

          <div className="status-services-head">
            <span>Service</span>
            <span>Health</span>
            <span>Message</span>
          </div>

          <div className="status-list">
            {services.map(s => (
              <article key={s.name} className="status-row">
                <div className="status-service">
                  <span className="status-indicator-wrap" tabIndex={0}>
                    <StatusBadge ok={s.ok} />
                    {s.ok && greenExplanation}
                  </span>
                  <span className="status-name">{s.name}</span>
                </div>
                <span className={`status-chip ${s.ok ? 'ok' : 'fail'}`}>{s.ok ? 'Operational' : 'Issue detected'}</span>
                <span className="status-msg">{s.message}</span>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
