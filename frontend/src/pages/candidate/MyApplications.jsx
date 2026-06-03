import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import Topnav from '../../components/Topnav'
import api from '../../api/axios'

const statusConfig = {
  pending: { label: 'Pending', cls: 'badge-pending' },
  reviewed: { label: 'Reviewed', cls: 'badge-reviewed' },
  accepted: { label: 'Accepted', cls: 'badge-accepted' },
  rejected: { label: 'Rejected', cls: 'badge-rejected' },
}

export default function MyApplications() {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [coverModal, setCoverModal] = useState(null)
  const [interviewModal, setInterviewModal] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/applications/mine').then(r => setApps(r.data)).finally(() => setLoading(false))
  }, [])

  const stats = {
    total: apps.length,
    pending: apps.filter(a => a.status === 'pending').length,
    accepted: apps.filter(a => a.status === 'accepted').length,
    reviewed: apps.filter(a => a.status === 'reviewed').length,
  }

  const cfg = (s) => statusConfig[s] || { label: s, cls: 'badge-default' }

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">
        <div className="page-header"><h1>My Applications</h1><p>Track the status of all your job applications</p></div>

        {apps.length > 0 && (
          <div className="card-grid card-grid-3" style={{ marginBottom: 28 }}>
            {[
              { label: 'Total Applied', value: stats.total, icon: 'description' },
              { label: 'Under Review', value: stats.pending + stats.reviewed, icon: 'hourglass_top' },
              { label: 'Accepted', value: stats.accepted, icon: 'check_circle' },
            ].map(s => (
              <div className="stat-card" key={s.label}>
                <span className="material-symbols-outlined" style={{ fontSize: 20, color: 'var(--accent)', marginBottom: 8, display: 'block' }}>{s.icon}</span>
                <div className="stat-label">{s.label}</div>
                <div className="stat-value">{s.value}</div>
              </div>
            ))}
          </div>
        )}

        {loading ? (
          <div className="empty-state"><div className="spinner" style={{ width: 28, height: 28 }} /></div>
        ) : apps.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <div className="empty-state-title">No applications yet</div>
            <div className="empty-state-sub">Browse jobs and submit your first application</div>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Job Title</th><th>CV Submitted</th><th>Applied On</th><th>Status</th><th>AI Tools</th></tr>
              </thead>
              <tbody>
                {apps.map(app => (
                  <tr key={app._id}>
                    <td><span style={{ fontFamily: 'var(--font-headline)', fontWeight: 700, color: 'var(--text-primary)' }}>{app.job?.title || ''}</span></td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                      <div className="flex-center gap-8">
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>description</span>
                        {app.cv?.fileName || ''}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{new Date(app.createdAt).toLocaleDateString()}</td>
                    <td><span className={`badge ${cfg(app.status).cls}`}>{cfg(app.status).label}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setCoverModal(app)}
                          title="Generate cover letter">
                          <span className="material-symbols-outlined" style={{ fontSize: 13 }}>mail</span>
                          Cover Letter
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => setInterviewModal(app)}
                          title="Interview preparation">
                          <span className="material-symbols-outlined" style={{ fontSize: 13 }}>psychology</span>
                          Interview Prep
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Cover Letter Modal */}
      {coverModal && (
        <CoverLetterModal app={coverModal} onClose={() => setCoverModal(null)} />
      )}

      {/* Interview Prep Modal */}
      {interviewModal && (
        <InterviewPrepModal app={interviewModal} onClose={() => setInterviewModal(null)} />
      )}
    </div>
  )
}

// ── Cover Letter Generator ──────────────────────────────────────
function CoverLetterModal({ app, onClose }) {
  const [loading, setLoading] = useState(false)
  const [letter, setLetter] = useState('')
  const [copied, setCopied] = useState(false)
  const [form, setForm] = useState({ name: '', company: '', tone: 'professional' })

  const generate = async () => {
    setLoading(true); setLetter('')
    try {
      const { data } = await api.post('/ai/cover-letter', {
        jobTitle: app.job?.title,
        jobDescription: app.job?.description,
        applicantName: form.name,
        companyName: form.company,
        tone: form.tone
      })
      setLetter(data.text || 'Failed to generate. Please try again.')
    } catch (error) {
      setLetter(error.response?.data?.message || 'Error generating cover letter.')
    }
    finally { setLoading(false) }
  }

  const copy = () => { navigator.clipboard.writeText(letter); setCopied(true); setTimeout(() => setCopied(false), 2000) }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 640 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">✉️ Cover Letter Generator</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 18 }}>
          Generating for: <strong>{app.job?.title}</strong>
        </p>
        <div className="form-stack" style={{ marginBottom: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Your Full Name</label>
              <input className="form-input" placeholder="Karim Brahmi" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Company Name</label>
              <input className="form-input" placeholder="TechCorp" value={form.company}
                onChange={e => setForm({ ...form, company: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Tone</label>
            <select className="form-select" value={form.tone} onChange={e => setForm({ ...form, tone: e.target.value })}>
              <option value="professional">Professional</option>
              <option value="enthusiastic">Enthusiastic</option>
              <option value="formal">Formal</option>
              <option value="creative">Creative</option>
            </select>
          </div>
        </div>
        <button className="btn btn-primary btn-full" onClick={generate} disabled={loading} style={{ marginBottom: 16 }}>
          {loading ? <><span className="spinner" /> Generating<span className="thinking-dots" /></> : '✨ Generate Cover Letter'}
        </button>
        {letter && (
          <>
            <div className="ai-response-box" style={{ maxHeight: 380, overflowY: 'auto' }}>
              <ReactMarkdown>{letter}</ReactMarkdown>
            </div>
            <div className="flex gap-8" style={{ marginTop: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost btn-sm" onClick={copy}>
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>{copied ? 'check' : 'content_copy'}</span>
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ── Interview Prep Modal ─────────────────────────────────────────
function InterviewPrepModal({ app, onClose }) {
  const [loading, setLoading] = useState(false)
  const [questions, setQuestions] = useState('')

  const generate = async () => {
    setLoading(true); setQuestions('')
    try {
      const { data } = await api.post('/ai/interview-prep', {
        jobTitle: app.job?.title,
        jobDescription: app.job?.description
      })
      setQuestions(data.text || 'Failed to generate questions.')
    } catch (error) {
      setQuestions(error.response?.data?.message || 'Error generating questions.')
    }
    finally { setLoading(false) }
  }

  useEffect(() => { generate() }, [])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 640 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">🎯 Interview Preparation</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 18 }}>
          Role: <strong>{app.job?.title}</strong>
        </p>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 32 }}>
            <div className="spinner" style={{ width: 32, height: 32, margin: '0 auto 12px' }} />
            <div style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Generating questions<span className="thinking-dots" /></div>
          </div>
        ) : (
          <>
            <div className="ai-response-box" style={{ maxHeight: 380, overflowY: 'auto' }}>
              <ReactMarkdown>{questions}</ReactMarkdown>
            </div>
            <div className="flex gap-8" style={{ marginTop: 12, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost btn-sm" onClick={generate}>
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>refresh</span>
                Regenerate
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => { navigator.clipboard.writeText(questions) }}>
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>content_copy</span>
                Copy
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
