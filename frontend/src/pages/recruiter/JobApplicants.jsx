import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Topnav from '../../components/Topnav'
import ScoreBadge from '../../components/ScoreBadge'
import api from '../../api/axios'

const API = 'http://localhost:8080'
const statusOptions = ['pending', 'reviewed', 'accepted', 'rejected']
const statusConfig = {
  pending:  { label: 'Pending',  cls: 'badge-pending'  },
  reviewed: { label: 'Reviewed', cls: 'badge-reviewed' },
  accepted: { label: 'Accepted', cls: 'badge-accepted' },
  rejected: { label: 'Rejected', cls: 'badge-rejected' },
}

function calcAge(dob) {
  if (!dob) return null
  const today = new Date(), birth = new Date(dob)
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age
}

function formatDate(dob) {
  if (!dob) return null
  return new Date(dob).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })
}

function CandidateProfileModal({ candidate, onClose }) {
  if (!candidate) return null
  const initials = `${candidate.fname?.[0] || ''}${candidate.lname?.[0] || ''}`.toUpperCase()
  const age      = calcAge(candidate.dob)
  const birthday = formatDate(candidate.dob)

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Candidate Profile</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Header row — avatar + name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 22, paddingBottom: 22, borderBottom: '1px solid rgba(196,198,205,0.2)' }}>
          <div style={{
            width: 60, height: 60, borderRadius: 'var(--radius-sm)',
            background: candidate.avatarColor || '#006397',
            display: 'grid', placeItems: 'center',
            fontSize: 20, fontWeight: 800, fontFamily: 'var(--font-headline)',
            color: 'white', flexShrink: 0,
          }}>
            {initials}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: 18, color: 'var(--text-primary)' }}>
              {candidate.fname} {candidate.lname}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{candidate.email}</div>
          </div>
        </div>

        {/* Age & Birthday — shown to recruiter only */}
        {(age !== null || birthday) && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
            {age !== null && (
              <div style={{ background: 'var(--glass-01)', borderRadius: 'var(--radius-sm)', padding: '12px 14px' }}>
                <div className="label-upper" style={{ marginBottom: 4 }}>Age</div>
                <div style={{ fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: 22, color: 'var(--text-primary)' }}>
                  {age} <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-secondary)' }}>years old</span>
                </div>
              </div>
            )}
            {birthday && (
              <div style={{ background: 'var(--glass-01)', borderRadius: 'var(--radius-sm)', padding: '12px 14px' }}>
                <div className="label-upper" style={{ marginBottom: 4 }}>Birthday</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginTop: 4 }}>{birthday}</div>
              </div>
            )}
          </div>
        )}

        {/* About */}
        {candidate.about && (
          <div style={{ marginBottom: 20 }}>
            <div className="label-upper" style={{ marginBottom: 8 }}>About</div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.75 }}>
              {candidate.about}
            </p>
          </div>
        )}

        {/* Skills */}
        {candidate.skills?.length > 0 && (
          <div>
            <div className="label-upper" style={{ marginBottom: 10 }}>Skills</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {candidate.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}
            </div>
          </div>
        )}

        {!candidate.about && !candidate.skills?.length && age === null && (
          <div className="empty-state" style={{ padding: '20px 0' }}>
            <div className="empty-state-sub">This candidate hasn't filled in their profile yet.</div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function JobApplicants() {
  const { jobId } = useParams()
  const navigate  = useNavigate()

  const [applications, setApplications]   = useState([])
  const [jobTitle, setJobTitle]           = useState('')
  const [loading, setLoading]             = useState(true)
  const [updating, setUpdating]           = useState(null)
  const [evaluating, setEvaluating]       = useState(null)
  const [evaluatingAll, setEvaluatingAll] = useState(false)
  const [evalProgress, setEvalProgress]   = useState({ done: 0, total: 0 })
  const [msg, setMsg]                     = useState({ type: '', text: '' })
  const [profileModal, setProfileModal]   = useState(null)
  const [search, setSearch]               = useState('')

  const sortByScore = (arr) => [...arr].sort((x, y) => {
    if (x.matchingScore === null && y.matchingScore === null) return 0
    if (x.matchingScore === null) return 1
    if (y.matchingScore === null) return -1
    return y.matchingScore - x.matchingScore
  })

  useEffect(() => {
    Promise.all([api.get(`/jobs/${jobId}`), api.get(`/applications/job/${jobId}`)])
      .then(([j, a]) => { setJobTitle(j.data.title); setApplications(sortByScore(a.data)) })
      .catch(() => setMsg({ type: 'error', text: 'Failed to load applicants.' }))
      .finally(() => setLoading(false))
  }, [jobId])

  const flash = (type, text) => {
    setMsg({ type, text })
    setTimeout(() => setMsg({ type: '', text: '' }), 4000)
  }

  const updateStatus = async (appId, status) => {
    setUpdating(appId)
    try {
      await api.put(`/applications/${appId}/status`, { status })
      if (status === 'accepted') {
        const acc = applications.find(a => a._id === appId)
        setApplications(prev => prev.map(a => {
          if (a._id === appId) return { ...a, status: 'accepted' }
          if (a.candidate?._id === acc?.candidate?._id) return { ...a, status: 'rejected' }
          return a
        }))
      } else {
        setApplications(prev => prev.map(a => a._id === appId ? { ...a, status } : a))
      }
      flash('success', `Status updated to "${status}".`)
    } catch (err) {
      flash('error', err.response?.data?.message || 'Update failed.')
    } finally { setUpdating(null) }
  }

  const reEvaluate = async (appId) => {
    setEvaluating(appId)
    try {
      const { data } = await api.post(`/applications/${appId}/evaluate`)
      setApplications(prev => sortByScore(prev.map(a =>
        a._id === appId ? { ...a, matchingScore: data.matchingScore } : a
      )))
      flash('success', `Score: ${data.matchingScore.toFixed(1)}%`)
    } catch {
      flash('error', 'AI scoring failed. Is Flask running?')
    } finally { setEvaluating(null) }
  }

  const reEvaluateAll = async () => {
    if (!confirm(`Re-score all ${applications.length} applicants simultaneously?`)) return
    setEvaluatingAll(true)
    setEvalProgress({ done: 0, total: applications.length })

    const results = await Promise.allSettled(
      applications.map(app =>
        api.post(`/applications/${app._id}/evaluate`)
          .then(res => {
            setApplications(prev => prev.map(a =>
              a._id === app._id ? { ...a, matchingScore: res.data.matchingScore } : a
            ))
            setEvalProgress(p => ({ ...p, done: p.done + 1 }))
            return { score: res.data.matchingScore }
          })
          .catch(() => { setEvalProgress(p => ({ ...p, done: p.done + 1 })); return { failed: true } })
      )
    )

    setApplications(prev => sortByScore(prev))
    const failed = results.filter(r => r.value?.failed).length
    flash(failed > 0 ? 'error' : 'success',
      failed > 0
        ? `Done: ${results.length - failed} scored, ${failed} failed.`
        : `All ${results.length} applicants re-scored!`)
    setEvaluatingAll(false)
  }

  const viewCV     = (cvId) => { const t = localStorage.getItem('token'); window.open(`${API}/api/cv/preview/${cvId}?token=${t}`, '_blank') }
  const downloadCV = (cvId) => { const t = localStorage.getItem('token'); const a = document.createElement('a'); a.href = `${API}/api/cv/file/${cvId}?token=${t}`; a.download = true; a.click() }

  const filtered = applications.filter(app => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    const c = app.candidate || {}
    return (
      `${c.fname} ${c.lname}`.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.skills?.some(s => s.toLowerCase().includes(q))
    )
  })

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">

        <div className="flex-center gap-12" style={{ marginBottom: 10 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/my-jobs')}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_back</span>
            Back to Jobs
          </button>
        </div>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <div className="flex-between" style={{ marginBottom: 16 }}>
            <div className="page-header" style={{ marginBottom: 0 }}>
              <h1>Applicants</h1>
              <p>
                <strong style={{ color: 'var(--text-primary)' }}>{jobTitle}</strong>
                {' · '}{applications.length} application{applications.length !== 1 ? 's' : ''}
                {' · '}ranked by AI score ↓
              </p>
            </div>
            {applications.length > 0 && (
              <button className="btn btn-ghost" onClick={reEvaluateAll} disabled={evaluatingAll}>
                {evaluatingAll
                  ? <><span className="spinner" /> {evalProgress.done}/{evalProgress.total} scored…</>
                  : <><span className="material-symbols-outlined" style={{ fontSize: 16 }}>psychology</span> Re-score All</>
                }
              </button>
            )}
          </div>

          {applications.length > 0 && (
            <div style={{ position: 'relative', maxWidth: 340 }}>
              <span className="material-symbols-outlined" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 18, color: 'var(--text-muted)' }}>search</span>
              <input className="form-input" placeholder="Search by name, email or skill…" value={search}
                onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 38 }} />
            </div>
          )}
        </div>

        {msg.text && <div className={`alert alert-${msg.type}`} style={{ marginBottom: 20 }}>{msg.text}</div>}

        {loading ? (
          <div className="empty-state"><div className="spinner" style={{ width: 28, height: 28 }} /></div>
        ) : applications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <div className="empty-state-title">No applicants yet</div>
            <div className="empty-state-sub">Candidates who apply will appear here, ranked by AI score</div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <div className="empty-state-title">No results for "{search}"</div>
            <div className="empty-state-sub">Try a different name, email or skill</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.map((app, i) => {
              const cand    = app.candidate || {}
              const initials = `${cand.fname?.[0] || ''}${cand.lname?.[0] || ''}`.toUpperCase()

              return (
                <div key={app._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '18px 24px' }}>

                  {/* Rank */}
                  <div style={{ width: 28, fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: 18, color: i === 0 && !search ? 'var(--accent)' : 'var(--text-muted)', flexShrink: 0, textAlign: 'center' }}>
                    {i + 1}
                  </div>

                  {/* Avatar */}
                  <div
                    style={{ width: 42, height: 42, borderRadius: 'var(--radius-sm)', background: cand.avatarColor || '#006397', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 700, color: 'white', fontFamily: 'var(--font-headline)', flexShrink: 0, cursor: 'pointer', transition: 'opacity 0.15s' }}
                    onClick={() => setProfileModal(cand)}
                    title="View candidate profile"
                    onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
                    onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                  >
                    {initials}
                  </div>

                  {/* Candidate info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-headline)', fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', cursor: 'pointer' }}
                      onClick={() => setProfileModal(cand)}>
                      {cand.fname} {cand.lname}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{cand.email}</div>
                    {cand.skills?.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                        {cand.skills.slice(0, 3).map(s => (
                          <span key={s} className="skill-tag" style={{ fontSize: 10, padding: '2px 8px' }}>{s}</span>
                        ))}
                        {cand.skills.length > 3 && <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>+{cand.skills.length - 3}</span>}
                      </div>
                    )}
                  </div>

                  {/* Score bar */}
                  <div style={{ width: 200 }}>
                    <div className="label-upper" style={{ marginBottom: 6 }}>AI Match</div>
                    <ScoreBadge score={app.matchingScore} showBar={true} />
                  </div>

                  {/* Date */}
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 80, textAlign: 'center' }}>
                    {new Date(app.createdAt).toLocaleDateString()}
                  </div>

                  {/* Status */}
                  <div style={{ minWidth: 90, textAlign: 'center' }}>
                    <span className={`badge ${statusConfig[app.status]?.cls || 'badge-default'}`}>
                      {statusConfig[app.status]?.label || app.status}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-8" style={{ flexShrink: 0 }}>
                    {app.cv && (
                      <div className="flex gap-6">
                        <button className="btn btn-ghost btn-sm" onClick={() => viewCV(app.cv._id)} title="View CV">
                          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>visibility</span> View
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => downloadCV(app.cv._id)} title="Download CV">
                          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>download</span>
                        </button>
                      </div>
                    )}

                    <select className="form-select" style={{ width: 'auto', padding: '6px 10px', fontSize: 12 }}
                      value={app.status} disabled={updating === app._id}
                      onChange={e => updateStatus(app._id, e.target.value)}>
                      {statusOptions.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>

                    <button className="btn btn-ghost btn-sm" onClick={() => reEvaluate(app._id)}
                      disabled={evaluating === app._id || evaluatingAll} title="Re-run AI score">
                      {evaluating === app._id
                        ? <span className="spinner" />
                        : <span className="material-symbols-outlined" style={{ fontSize: 14 }}>psychology</span>
                      }
                    </button>
                  </div>

                </div>
              )
            })}
          </div>
        )}
      </main>

      {profileModal && <CandidateProfileModal candidate={profileModal} onClose={() => setProfileModal(null)} />}
    </div>
  )
}
