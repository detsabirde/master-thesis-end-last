import { useEffect, useRef } from 'react'

// Returns a smooth gradient color between red → orange → green
// based on the score (0-100)
function scoreColor(score) {
  if (score === null || score === undefined) return '#c4c6cd'

  const s = Math.max(0, Math.min(100, score))

  if (s <= 30) {
    // 0–30: red shades
    // interpolate from #e53935 (0) to #ef6c00 (30)
    const t = s / 30
    const r = Math.round(229 + (239 - 229) * t)
    const g = Math.round(57  + (108 - 57)  * t)
    const b = Math.round(53  + (0   - 53)  * t)
    return `rgb(${r},${g},${b})`
  }

  if (s <= 70) {
    // 30–70: orange shades
    // interpolate from #ef6c00 (30) to #f9a825 (70)
    const t = (s - 30) / 40
    const r = Math.round(239 + (249 - 239) * t)
    const g = Math.round(108 + (168 - 108) * t)
    const b = Math.round(0   + (37  - 0)   * t)
    return `rgb(${r},${g},${b})`
  }

  // 70–100: orange → green
  // interpolate from #f9a825 (70) to #2e7d32 (100)
  const t = (s - 70) / 30
  const r = Math.round(249 + (46  - 249) * t)
  const g = Math.round(168 + (125 - 168) * t)
  const b = Math.round(37  + (50  - 37)  * t)
  return `rgb(${r},${g},${b})`
}

// Returns background color for the badge label (lighter tint)
function scoreBg(score) {
  if (score === null || score === undefined) return 'var(--surface-container)'
  if (score >= 70) return 'rgba(46,125,50,0.10)'
  if (score >= 30) return 'rgba(239,108,0,0.10)'
  return 'rgba(229,57,53,0.10)'
}

export default function ScoreBadge({ score, showBar = false }) {
  const barRef = useRef(null)
  const color  = scoreColor(score)

  useEffect(() => {
    if (showBar && barRef.current && score !== null && score !== undefined) {
      setTimeout(() => {
        if (barRef.current) {
          barRef.current.style.width      = `${Math.min(score, 100)}%`
          barRef.current.style.background = color
        }
      }, 100)
    }
  }, [score, showBar, color])

  if (score === null || score === undefined) {
    if (showBar) return (
      <div className="score-bar-wrap">
        <div className="score-bar-track">
          <div className="score-bar-fill" style={{ width: 0 }} />
        </div>
        <span className="score-bar-value" style={{ color: 'var(--outline)' }}>—</span>
      </div>
    )
    return <span className="score-badge score-null">Pending</span>
  }

  if (showBar) return (
    <div className="score-bar-wrap">
      <div className="score-bar-track">
        <div
          ref={barRef}
          className="score-bar-fill"
          style={{ width: 0, background: color }}
        />
      </div>
      <span className="score-bar-value" style={{ color }}>
        {score.toFixed(0)}%
      </span>
    </div>
  )

  return (
    <span className="score-badge" style={{ background: scoreBg(score), color }}>
      {score.toFixed(1)}%
    </span>
  )
}
