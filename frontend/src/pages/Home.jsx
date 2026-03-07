import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useErrorPopup } from '../components/ErrorPopupProvider.jsx'
import API_URL from '../config.js'
import { ApiError, classifyError } from '../utils/errorUtils.js'
import './styles/Home.css'

const STEPS = [
  { id: 1, icon: '🔗', label: 'Fetching page' },
  { id: 2, icon: '🕷️', label: 'Scraping content' },
  { id: 3, icon: '🤖', label: 'AI analysis' },
  { id: 4, icon: '✅', label: 'Done!' },
]

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: '🌐',
    title: 'Paste a URL',
    desc: 'Enter any public page and PixelSnitch creates an audit session in seconds.',
    details: ['Supports landing pages, docs, and ecommerce pages', 'No plugin or code install needed'],
    outcome: 'Input is validated before analysis starts',
  },
  {
    step: '02',
    icon: '🕷️',
    title: 'Live page crawl',
    desc: 'We fetch the page, inspect the DOM, and capture content and UI patterns.',
    details: ['Extracts structure, copy, metadata, and interaction signals', 'Runs checks across desktop and mobile breakpoints'],
    outcome: 'Raw UX evidence is collected for scoring',
  },
  {
    step: '03',
    icon: '🤖',
    title: 'AI UX diagnosis',
    desc: 'Our model reviews behavior and heuristics across 6 UX categories.',
    details: ['Flags friction, trust issues, clarity gaps, and accessibility misses', 'Ranks findings by expected business impact'],
    outcome: 'A prioritized issue list is generated',
  },
  {
    step: '04',
    icon: '📊',
    title: 'Action-ready report',
    desc: 'Get a clear scorecard with fixes your team can ship fast.',
    details: ['Before/after recommendations with concrete rewrite ideas', 'Priority labels so teams tackle the highest ROI first'],
    outcome: 'You know what to fix now, next, and later',
  },
]

const WHY_TEAMS_USE = [
  {
    icon: '🔎',
    title: 'Evidence over opinions',
    label: 'Decision speed',
    desc: 'Each insight is tied to real page proof so design and product reviews become objective.',
    bullets: ['Anchored in content, structure, and trust signals', 'Clear issue rationale for faster stakeholder buy-in'],
    metric: 'Fewer review loops',
  },
  {
    icon: '🎯',
    title: 'Impact-first prioritization',
    label: 'Execution focus',
    desc: 'Findings are ranked by conversion friction and usability risk, not random checklists.',
    bullets: ['High-ROI fixes surfaced first', 'Prevents teams from wasting cycles on low-impact polish'],
    metric: 'Better sprint ROI',
  },
  {
    icon: '⚡',
    title: 'Built to ship quickly',
    label: 'Delivery velocity',
    desc: 'Actionable rewrites and fix direction help teams move from report to release in one cycle.',
    bullets: ['Before/after guidance for messaging and UX', 'Cross-functional clarity for design, dev, and growth'],
    metric: 'Faster time to fix',
  },
]

const USE_CASES = [
  {
    icon: '🚀',
    role: 'Startup founders',
    pain: 'Need faster landing page validation before spending on paid traffic.',
    win: 'Ship clearer messaging and remove friction before acquisition campaigns scale.',
    focus: ['Headline clarity', 'Trust signals', 'Lead capture UX'],
  },
  {
    icon: '🎨',
    role: 'Product designers',
    pain: 'Need objective UX input to support critique and handoff decisions.',
    win: 'Turn design reviews into measurable improvements, not subjective debates.',
    focus: ['Flow clarity', 'Visual hierarchy', 'Accessibility signals'],
  },
  {
    icon: '💻',
    role: 'Engineering teams',
    pain: 'Need to catch UX debt and structure issues before release.',
    win: 'Reduce rework by fixing high-impact interaction and content problems early.',
    focus: ['DOM structure', 'Interaction friction', 'Release readiness'],
  },
  {
    icon: '📈',
    role: 'Growth teams',
    pain: 'Need clearer conversion paths across landing pages and experiments.',
    win: 'Prioritize fixes that improve trust and conversion performance quickly.',
    focus: ['Conversion blockers', 'Copy confidence', 'CTA clarity'],
  },
]

const EXAMPLE_URLS = [
  'https://acme.com',
  'https://notion.so',
  'https://stripe.com',
  'https://airbnb.com',
]

const HERO_SUB_COPY = 'Because “I think it’s fine” is not a UX strategy.'

export default function Home() {
  const [url, setUrl] = useState('')
  const [step, setStep] = useState(0)
  const [placeholder, setPlaceholder] = useState('https://yourwebsite.com')
  const [typedHeroSub, setTypedHeroSub] = useState('')
  const navigate = useNavigate()
  const { showError } = useErrorPopup()
  const isAnalyzing = step > 0 && step < 4

  useEffect(() => {
    let urlIndex = 0
    let charIndex = 0
    let deleting = false
    let timeoutId

    const tick = () => {
      const currentExample = EXAMPLE_URLS[urlIndex]

      if (!deleting) {
        charIndex += 1
        setPlaceholder(currentExample.slice(0, charIndex))
        if (charIndex === currentExample.length) {
          deleting = true
          timeoutId = setTimeout(tick, 1200)
          return
        }
        timeoutId = setTimeout(tick, 75)
        return
      }

      charIndex -= 1
      setPlaceholder(currentExample.slice(0, charIndex))
      if (charIndex === 0) {
        deleting = false
        urlIndex = (urlIndex + 1) % EXAMPLE_URLS.length
        timeoutId = setTimeout(tick, 350)
        return
      }
      timeoutId = setTimeout(tick, 45)
    }

    timeoutId = setTimeout(tick, 500)
    return () => clearTimeout(timeoutId)
  }, [])

  useEffect(() => {
    let charIndex = 0
    let deleting = false
    let timeoutId

    const tick = () => {
      if (!deleting) {
        charIndex += 1
        setTypedHeroSub(HERO_SUB_COPY.slice(0, charIndex))
        if (charIndex === HERO_SUB_COPY.length) {
          deleting = true
          timeoutId = setTimeout(tick, 1300)
          return
        }
        timeoutId = setTimeout(tick, 34)
        return
      }

      charIndex -= 1
      setTypedHeroSub(HERO_SUB_COPY.slice(0, charIndex))
      if (charIndex === 0) {
        deleting = false
        timeoutId = setTimeout(tick, 500)
        return
      }
      timeoutId = setTimeout(tick, 20)
    }

    timeoutId = setTimeout(tick, 450)
    return () => clearTimeout(timeoutId)
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!url.trim()) {
      showError(classifyError({ type: 'missing_url' }))
      return
    }

    try {
      const parsed = new URL(url.trim())
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        showError(classifyError({ type: 'invalid_url' }))
        return
      }
    } catch {
      showError(classifyError({ type: 'invalid_url' }))
      return
    }
    setStep(1)

    try {
      setStep(2)
      const res = await fetch(`${API_URL}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      setStep(3)
      if (!res.ok) {
        throw new ApiError(res.status, await res.text())
      }
      const data = await res.json()
      setStep(4)
      setTimeout(() => navigate(`/review/${data.id}`), 600)
    } catch (err) {
      showError(classifyError(err, 'Unable to analyze this website right now.'))
      setStep(0)
    }
  }

  return (
    <div className="home">
      <div className="home-orb home-orb-1" />
      <div className="home-orb home-orb-2" />

      {/* Product name */}
      <div className="home-product-name">PixelSnitch</div>

      {/* Heading + subheading */}
      <div className="home-hero">
        <h1 className="home-title">
          Your website has secrets.<br />
          <span className="home-title-accent">We expose them.</span>
        </h1>
        <p className="home-sub">
          {typedHeroSub}
          <span className="home-sub-cursor">|</span>
        </p>
      </div>

      {/* URL input */}
      <div className="home-card">
        <form className="url-form" onSubmit={handleSubmit}>
          <div className="url-input-wrap">
            <span className="url-prefix">🌐</span>
            <input
              className="url-input"
              type="url"
              placeholder={placeholder}
              value={url}
              onChange={e => setUrl(e.target.value)}
              disabled={isAnalyzing}
              required
            />
          </div>
          <button className="url-btn" type="submit" disabled={isAnalyzing}>
            {isAnalyzing
              ? <><span className="btn-spinner" /> Analyzing...</>
              : <>Analyze →</>}
          </button>
        </form>

        {step > 0 && (
          <div className="steps">
            {STEPS.map((s, i) => {
              const state = step > s.id ? 'done' : step === s.id ? 'active' : 'idle'
              return (
                <div key={s.id} className="step-wrap">
                  <div className={`step ${state}`}>
                    <span className="step-icon">{state === 'done' ? '✓' : s.icon}</span>
                    <span className="step-label">{s.label}</span>
                  </div>
                  {i < STEPS.length - 1 && <div className={`step-line ${step > s.id ? 'filled' : ''}`} />}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* How it works */}
      <section className="hiw-section" aria-labelledby="how-it-works-title">
        <div className="hiw-head">
          <p className="hiw-kicker">Process</p>
          <h2 id="how-it-works-title" className="hiw-title">How PixelSnitch works</h2>
          <p className="hiw-lead">
            Built for founders, designers, and product teams that need objective UX feedback before shipping.
          </p>
        </div>

        <div className="hiw-grid">
          {HOW_IT_WORKS.map((item, i) => (
            <article key={item.step} className="hiw-card">
              <div className="hiw-top">
                <span className="hiw-step">Step {item.step}</span>
                <span className="hiw-icon" aria-hidden="true">{item.icon}</span>
              </div>
              <h3 className="hiw-name">{item.title}</h3>
              <p className="hiw-desc">{item.desc}</p>
              <ul className="hiw-list">
                {item.details.map(detail => <li key={detail}>{detail}</li>)}
              </ul>
              <p className="hiw-outcome">{item.outcome}</p>
              {i < HOW_IT_WORKS.length - 1 && <div className="hiw-connector" aria-hidden="true" />}
            </article>
          ))}
        </div>

        <div className="hiw-footnote">
          <p>Average scan time: under 30 seconds</p>
          <p>Output format: scored report + fix playbook</p>
          <p>Focus areas: clarity, trust, usability, and conversion flow</p>
        </div>
      </section>

      {/* Why PixelSnitch */}
      <section className="why-section" aria-labelledby="why-title">
        <div className="why-head">
          <h2 id="why-title" className="why-title">Why teams use PixelSnitch</h2>
          <p className="why-lead">
            Most teams ship based on instinct. High-performing teams ship based on evidence.
          </p>
        </div>

        <div className="why-layout">
          <article className="why-feature">
            <p className="why-feature-kicker">Team advantage</p>
            <h3>From “looks good” to “here’s the proof”</h3>
            <p>
              PixelSnitch gives teams a common source of truth for UX quality, so planning,
              feedback, and releases are based on evidence instead of gut feel.
            </p>
            <div className="why-feature-points">
              <span>Prioritized fixes</span>
              <span>Objective scoring</span>
              <span>Action-ready recommendations</span>
            </div>
          </article>

          <div className="why-points">
            {WHY_TEAMS_USE.map(item => (
              <article key={item.title} className="why-point">
                <div className="why-point-head">
                  <span className="why-point-icon" aria-hidden="true">{item.icon}</span>
                  <div>
                    <p className="why-point-label">{item.label}</p>
                    <h3>{item.title}</h3>
                  </div>
                  <span className="why-point-metric">{item.metric}</span>
                </div>
                <p>{item.desc}</p>
                <ul className="why-point-list">
                  {item.bullets.map(point => <li key={point}>{point}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Use cases */}
      {/* <section className="usecase-section" aria-labelledby="usecase-title">
        <div className="usecase-head">
          <h2 id="usecase-title" className="usecase-title">Who it’s for</h2>
          <p className="usecase-lead">
            Different teams use PixelSnitch differently. The outcome is the same: faster, clearer UX decisions.
          </p>
        </div>

        <div className="usecase-panel">
          {USE_CASES.map(item => (
            <article key={item.role} className="usecase-item">
              <div className="usecase-role">
                <span className="usecase-icon" aria-hidden="true">{item.icon}</span>
                <h3>{item.role}</h3>
              </div>
              <p className="usecase-pain"><strong>Challenge:</strong> {item.pain}</p>
              <p className="usecase-win"><strong>Result:</strong> {item.win}</p>
              <div className="usecase-focus">
                {item.focus.map(tag => <span key={tag}>{tag}</span>)}
              </div>
            </article>
          ))}
        </div>
      </section> */}

      {/* Final CTA */}
      <section className="cta-section">
        <div className="cta-card">
          <div className="cta-main">
            <h2>Stop guessing. Start fixing.</h2>
            <p>
              Run a scan, get a score, and walk away with a prioritized action plan.
              Your next UX win is 30 seconds away.
            </p>
            <button
              className="cta-btn"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              Analyze a website →
            </button>
          </div>

          <div className="cta-side">
            <div className="cta-point">
              <p className="cta-point-label">Output</p>
              <p className="cta-point-value">Prioritized fixes</p>
            </div>
            <div className="cta-point">
              <p className="cta-point-label">Speed</p>
              <p className="cta-point-value">Audit in under 30s</p>
            </div>
            <div className="cta-point">
              <p className="cta-point-label">Teams</p>
              <p className="cta-point-value">Design • Dev • Growth</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
