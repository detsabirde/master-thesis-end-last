import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Topnav from '../../components/Topnav'
import api from '../../api/axios'

const STATUS_BADGE = {
  pending:  { cls:'badge-pending',  icon:'pending',       label:'Pending' },
  approved: { cls:'badge-accepted', icon:'check_circle',  label:'Approved' },
  rejected: { cls:'badge-rejected', icon:'cancel',        label:'Rejected' },
}

// ── Rejection reason modal ────────────────────────────────────────────────────
function RejectModal({ title, onConfirm, onCancel }) {
  const [reason, setReason] = useState('')
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" style={{ maxWidth:440 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Reject {title}</h3>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <div style={{ padding:'4px 0 20px' }}>
          <div className="form-group">
            <label className="form-label">Rejection Reason (visible to recruiter)</label>
            <textarea className="form-textarea" style={{ minHeight:100 }}
              placeholder="e.g. The job description is incomplete. Please provide more details about responsibilities and requirements."
              value={reason} onChange={e => setReason(e.target.value)} />
          </div>
        </div>
        <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
          <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" onClick={() => onConfirm(reason)}>
            <span className="material-symbols-outlined" style={{ fontSize:15 }}>cancel</span>
            Confirm Rejection
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Recruiter account card ─────────────────────────────────────────────────────
function RecruiterCard({ r, onApprove, onReject }) {
  const [rejecting, setRejecting] = useState(false)
  return (
    <>
      <div className="approval-card">
        <div className="approval-card-avatar" style={{ background: r.avatarColor||'#006397' }}>
          {r.fname[0]}{r.lname[0]}
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, fontSize:15, color:'var(--text-primary)', display:'flex', alignItems:'center', gap:6 }}>
            {r.fname} {r.lname}
            {r.isApproved && (
              <span className="verified-badge" title="Verified Company">
                <span className="material-symbols-outlined">check</span>
              </span>
            )}
          </div>
          <div style={{ fontSize:12, color:'var(--text-secondary)' }}>{r.email}</div>
          {r.company && (
            <div style={{ fontSize:12, color:'var(--accent-text)', marginTop:3, display:'flex', alignItems:'center', gap:4 }}>
              <span className="material-symbols-outlined" style={{ fontSize:13 }}>domain</span>
              {r.company}
            </div>
          )}
          {r.rejectionReason && (
            <div style={{ fontSize:11, color:'var(--error)', marginTop:4, display:'flex', gap:4 }}>
              <span className="material-symbols-outlined" style={{ fontSize:13 }}>info</span>
              Reason: {r.rejectionReason}
            </div>
          )}
        </div>
        <div style={{ fontSize:11, color:'var(--text-muted)', textAlign:'right' }}>
          {new Date(r.createdAt).toLocaleDateString()}
        </div>
        <span className={`badge ${r.isApproved ? 'badge-accepted' : 'badge-pending'}`}>
          {r.isApproved ? 'Approved' : '⏳ Pending'}
        </span>
        <div style={{ display:'flex', gap:8 }}>
          <Link to={`/company/${r._id}`} className="btn btn-ghost btn-sm">
            <span className="material-symbols-outlined" style={{ fontSize:14 }}>domain</span>
            View Profile
          </Link>
          {!r.isApproved && (
            <button className="btn btn-secondary btn-sm" onClick={() => onApprove(r._id)}>
              <span className="material-symbols-outlined" style={{ fontSize:14 }}>check_circle</span>
              Approve
            </button>
          )}
          {r.isApproved
            ? <button className="btn btn-danger btn-sm" onClick={() => setRejecting(true)}>Revoke</button>
            : <button className="btn btn-danger btn-sm" onClick={() => setRejecting(true)}>Reject</button>
          }
        </div>
      </div>
      {rejecting && (
        <RejectModal
          title={`${r.fname} ${r.lname}`}
          onConfirm={(reason) => { onReject(r._id, reason); setRejecting(false) }}
          onCancel={() => setRejecting(false)}
        />
      )}
    </>
  )
}

// ── Job post card ──────────────────────────────────────────────────────────────
function JobApprovalCard({ job, onApprove, onReject }) {
  const [rejecting, setRejecting] = useState(false)
  const [expanded, setExpanded]   = useState(false)
  const status = STATUS_BADGE[job.status] || STATUS_BADGE.pending

  return (
    <>
      <div className="approval-card" style={{ flexDirection:'column', alignItems:'stretch', gap:14 }}>
        {/* Top row */}
        <div style={{ display:'flex', alignItems:'flex-start', gap:14 }}>
          <div className="approval-card-avatar" style={{ background: job.createdBy?.avatarColor||'#7c3aed', flexShrink:0 }}>
            {(job.createdBy?.company || 'Co').slice(0, 2).toUpperCase()}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, fontSize:15 }}>{job.title}</div>
            <div style={{ fontSize:12, color:'var(--text-secondary)', display:'flex', gap:8, flexWrap:'wrap', marginTop:3 }}>
              <span style={{ color:'var(--accent-text)' }}>
                <span className="material-symbols-outlined" style={{ fontSize:12 }}>domain</span>
                {' '}{job.createdBy?.company || `${job.createdBy?.fname} ${job.createdBy?.lname}`}
              </span>
              {job.contractType && <span>· {job.contractType}</span>}
              {job.location?.wilaya && (
                <span>
                  · <span className="material-symbols-outlined" style={{ fontSize:12 }}>location_on</span>
                  {job.location.wilaya}
                </span>
              )}
              {job.sector && <span>· {job.sector}</span>}
            </div>
          </div>
          <span className={`badge ${status.cls}`}>
            <span className="material-symbols-outlined" style={{ fontSize:12 }}>{status.icon}</span>
            {status.label}
          </span>
          <div style={{ fontSize:11, color:'var(--text-muted)', whiteSpace:'nowrap' }}>
            {new Date(job.createdAt).toLocaleDateString()}
          </div>
        </div>

        {/* Rejection reason */}
        {job.status === 'rejected' && job.rejectionReason && (
          <div style={{ padding:'8px 12px', background:'var(--error-bg)', border:'1px solid rgba(244,63,94,0.2)', borderRadius:'var(--radius-sm)', fontSize:12, color:'var(--error)', display:'flex', gap:8 }}>
            <span className="material-symbols-outlined" style={{ fontSize:14, flexShrink:0 }}>info</span>
            {job.rejectionReason}
          </div>
        )}

        {/* Skills row */}
        {job.requiredSkills?.length > 0 && (
          <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
            {job.requiredSkills.slice(0, 6).map(s => (
              <span key={s} className="skill-tag">{s}</span>
            ))}
          </div>
        )}

        {/* Description preview */}
        <div
          style={{ fontSize:13, color:'var(--text-muted)', lineHeight:1.7, cursor:'pointer',
                   overflow: expanded ? 'visible' : 'hidden',
                   display: expanded ? 'block' : '-webkit-box',
                   WebkitLineClamp: expanded ? 'unset' : 3,
                   WebkitBoxOrient: 'vertical' }}
          onClick={() => setExpanded(e => !e)}
        >
          {job.description}
        </div>
        {job.description?.length > 200 && (
          <button style={{ fontSize:11, color:'var(--accent-text)', background:'none', border:'none', cursor:'pointer', textAlign:'left', padding:0 }}
            onClick={() => setExpanded(e => !e)}>
            {expanded ? 'Show less' : 'Read more…'}
          </button>
        )}

        {/* Actions */}
        {job.status !== 'approved' && (
          <div style={{ display:'flex', gap:10, paddingTop:4, borderTop:'1px solid var(--glass-border)' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => onApprove(job._id)}>
              <span className="material-symbols-outlined" style={{ fontSize:14 }}>check_circle</span>
              Approve Job
            </button>
            {job.status !== 'rejected' && (
              <button className="btn btn-danger btn-sm" onClick={() => setRejecting(true)}>
                <span className="material-symbols-outlined" style={{ fontSize:14 }}>cancel</span>
                Reject
              </button>
            )}
            {job.status === 'rejected' && (
              <button className="btn btn-ghost btn-sm" onClick={() => setRejecting(true)}>
                Edit Reason
              </button>
            )}
          </div>
        )}
        {job.status === 'approved' && (
          <div style={{ display:'flex', gap:10, paddingTop:4, borderTop:'1px solid var(--glass-border)' }}>
            <button className="btn btn-danger btn-sm" onClick={() => setRejecting(true)}>
              <span className="material-symbols-outlined" style={{ fontSize:14 }}>cancel</span>
              Revoke Approval
            </button>
          </div>
        )}
      </div>

      {rejecting && (
        <RejectModal
          title={job.title}
          onConfirm={(reason) => { onReject(job._id, reason); setRejecting(false) }}
          onCancel={() => setRejecting(false)}
        />
      )}
    </>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function AdminApprovals() {
  const [tab, setTab]         = useState('accounts')  // 'accounts' | 'jobs'
  const [recruiters, setRecruiters] = useState([])
  const [jobs, setJobs]       = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg]         = useState({ type:'', text:'' })
  const [acFilter, setAcFilter] = useState('pending')
  const [jbFilter, setJbFilter] = useState('pending')
  const [migrating, setMigrating] = useState(false)

  const flash = (type, text) => { setMsg({type,text}); setTimeout(() => setMsg({type:'',text:''}), 3800) }

  const loadAll = () => {
    setLoading(true)
    Promise.all([
      api.get('/admin/users?role=recruiter'),
      api.get('/admin/jobs'),
    ])
      .then(([r, j]) => { setRecruiters(r.data); setJobs(j.data) })
      .finally(() => setLoading(false))
  }
  useEffect(() => { loadAll() }, [])

  // ── One-time migration ────────────────────────────────────────────────────
  const runMigration = async () => {
    if (!confirm('This will approve all legacy jobs and recruiter accounts that have no status set. Continue?')) return
    setMigrating(true)
    try {
      const { data } = await api.post('/admin/migrate')
      flash('success', `Migration done: ${data.jobsApproved} jobs + ${data.recruitersApproved} recruiters approved.`)
      loadAll() // reload all data
    } catch (err) {
      flash('error', err.response?.data?.message || 'Migration failed.')
    } finally { setMigrating(false) }
  }


  // Account actions
  const approveRecruiter = async (id) => {
    await api.put(`/admin/users/${id}/approve`)
    setRecruiters(prev => prev.map(u => u._id===id ? {...u, isApproved:true, rejectionReason:''} : u))
    flash('success', 'Recruiter account approved.')
  }
  const rejectRecruiter = async (id, reason) => {
    await api.put(`/admin/users/${id}/reject`, { reason })
    setRecruiters(prev => prev.map(u => u._id===id ? {...u, isApproved:false, rejectionReason:reason} : u))
    flash('error', 'Recruiter account rejected.')
  }

  // Job actions
  const approveJob = async (id) => {
    await api.put(`/admin/jobs/${id}/approve`)
    setJobs(prev => prev.map(j => j._id===id ? {...j, status:'approved', rejectionReason:''} : j))
    flash('success', 'Job approved now visible to candidates.')
  }
  const rejectJob = async (id, reason) => {
    await api.put(`/admin/jobs/${id}/reject`, { reason })
    setJobs(prev => prev.map(j => j._id===id ? {...j, status:'rejected', rejectionReason:reason} : j))
    flash('error', 'Job rejected.')
  }

  // Counts
  const pendingRec  = recruiters.filter(r => !r.isApproved).length
  const approvedRec = recruiters.filter(r => r.isApproved).length
  const pendingJobs = jobs.filter(j => j.status==='pending').length
  const approvedJobs= jobs.filter(j => j.status==='approved').length
  const rejectedJobs= jobs.filter(j => j.status==='rejected').length

  const filteredRec  = recruiters.filter(r => acFilter==='all' ? true : acFilter==='pending' ? !r.isApproved : r.isApproved)
  const filteredJobs = jobs.filter(j => jbFilter==='all' ? true : j.status===jbFilter)

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">
        <div className="flex-between" style={{ marginBottom:0 }}>
          <div className="page-header" style={{ marginBottom:0 }}>
            <h1>Approval Center</h1>
            <p>Review and moderate recruiter accounts and job postings before they go live</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={runMigration} disabled={migrating}
            title="Approve all legacy jobs/recruiters with no status (run once after upgrade)">
            <span className="material-symbols-outlined" style={{ fontSize:15 }}>sync</span>
            {migrating ? 'Running…' : 'Approve Legacy Data'}
          </button>
        </div>

        {msg.text && <div className={`alert alert-${msg.type}`} style={{ marginBottom:20 }}>{msg.text}</div>}

        {/* Stat summary row */}
        <div className="card-grid card-grid-3" style={{ marginBottom:28 }}>
          <div className="admin-stat-card warning">
            <div className="stat-label">Pending Accounts</div>
            <div className="stat-value">{pendingRec}</div>
          </div>
          <div className="admin-stat-card warning">
            <div className="stat-label">Pending Job Posts</div>
            <div className="stat-value">{pendingJobs}</div>
          </div>
          <div className="admin-stat-card success">
            <div className="stat-label">Approved Jobs Live</div>
            <div className="stat-value">{approvedJobs}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="approval-tab-nav" style={{ marginBottom:24 }}>
          <button
            className={`approval-main-tab${tab==='accounts' ? ' approval-main-tab--active' : ''}`}
            onClick={() => setTab('accounts')}
          >
            <span className="material-symbols-outlined" style={{ fontSize:17 }}>badge</span>
            Company Accounts
            {pendingRec > 0 && <span className="approval-tab-badge">{pendingRec}</span>}
          </button>
          <button
            className={`approval-main-tab${tab==='jobs' ? ' approval-main-tab--active' : ''}`}
            onClick={() => setTab('jobs')}
          >
            <span className="material-symbols-outlined" style={{ fontSize:17 }}>work</span>
            Job Posts
            {pendingJobs > 0 && <span className="approval-tab-badge">{pendingJobs}</span>}
          </button>
        </div>

        {/* ── Accounts tab ──────────────────────────────── */}
        {tab === 'accounts' && (
          <div>
            <div style={{ display:'flex', gap:8, marginBottom:20 }}>
              {[
                ['pending',  `Pending (${pendingRec})`],
                ['approved', `Approved (${approvedRec})`],
                ['all',      `All (${recruiters.length})`],
              ].map(([f, label]) => (
                <button key={f} className={`btn btn-sm ${acFilter===f ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setAcFilter(f)}>{label}</button>
              ))}
            </div>

            {loading ? (
              <div className="empty-state"><div className="spinner" style={{ width:28, height:28 }} /></div>
            ) : filteredRec.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">✅</div>
                <div className="empty-state-title">No {acFilter} recruiter accounts</div>
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                {filteredRec.map(r => (
                  <RecruiterCard key={r._id} r={r}
                    onApprove={approveRecruiter}
                    onReject={rejectRecruiter} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Jobs tab ──────────────────────────────────── */}
        {tab === 'jobs' && (
          <div>
            <div style={{ display:'flex', gap:8, marginBottom:20 }}>
              {[
                ['pending',  `Pending (${pendingJobs})`],
                ['approved', `Approved (${approvedJobs})`],
                ['rejected', `Rejected (${rejectedJobs})`],
                ['all',      `All (${jobs.length})`],
              ].map(([f, label]) => (
                <button key={f} className={`btn btn-sm ${jbFilter===f ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setJbFilter(f)}>{label}</button>
              ))}
            </div>

            {loading ? (
              <div className="empty-state"><div className="spinner" style={{ width:28, height:28 }} /></div>
            ) : filteredJobs.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📋</div>
                <div className="empty-state-title">No {jbFilter} job posts</div>
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                {filteredJobs.map(job => (
                  <JobApprovalCard key={job._id} job={job}
                    onApprove={approveJob}
                    onReject={rejectJob} />
                ))}
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  )
}
