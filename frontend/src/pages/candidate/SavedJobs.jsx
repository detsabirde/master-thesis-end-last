import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Topnav from '../../components/Topnav'
import api from '../../api/axios'

export default function SavedJobs() {
  const [jobs, setJobs]       = useState([])
  const [loading, setLoading] = useState(true)
  const [cvs, setCvs]         = useState([])
  const [applyModal, setApplyModal] = useState(null)
  const [selectedCv, setSelectedCv] = useState('')
  const [msg, setMsg]         = useState({ type:'', text:'' })
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([api.get('/saved-jobs'), api.get('/cv/mycvs')])
      .then(([s, c]) => { setJobs(s.data); setCvs(c.data) })
      .finally(() => setLoading(false))
  }, [])

  const unsave = async (jobId) => {
    await api.delete(`/saved-jobs/${jobId}`)
    setJobs(jobs.filter(j => j._id !== jobId))
  }

  const submitApply = async () => {
    if (!selectedCv) return
    try {
      await api.post(`/applications/${applyModal._id}`, { cvId: selectedCv })
      setMsg({ type:'success', text:'Application submitted!' })
      setApplyModal(null)
    } catch (err) {
      setMsg({ type:'error', text: err.response?.data?.message || 'Failed.' })
      setApplyModal(null)
    }
  }

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">
        <div className="page-header"><h1>Saved Jobs</h1><p>Job offers you bookmarked for later</p></div>

        {msg.text && <div className={`alert alert-${msg.type}`} style={{marginBottom:20}}>{msg.text}</div>}

        {loading ? <div className="empty-state"><div className="spinner" style={{width:28,height:28}}/></div>
        : jobs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔖</div>
            <div className="empty-state-title">No saved jobs yet</div>
            <div className="empty-state-sub">Browse jobs and click the bookmark icon to save them</div>
            <button className="btn btn-primary" style={{marginTop:16}} onClick={()=>navigate('/jobs')}>Browse Jobs</button>
          </div>
        ) : (
          <div className="card-grid card-grid-2">
            {jobs.map(job => (
              <div className="job-card" key={job._id}>
                <div className="flex-between">
                  <div className="job-card-title">{job.title}</div>
                  <button className="btn btn-ghost btn-sm" onClick={() => unsave(job._id)} title="Remove from saved">
                    <span className="material-symbols-outlined" style={{fontSize:16,color:'var(--error)'}}>bookmark_remove</span>
                  </button>
                </div>
                <div className="job-card-desc">{job.description}</div>
                {job.requiredSkills?.length > 0 && (
                  <div className="job-card-skills">
                    {job.requiredSkills.map(s => <span key={s} className="skill-tag">{s}</span>)}
                  </div>
                )}
                {job.createdBy && (
                  <div style={{ fontSize:12,color:'var(--text-secondary)',display:'flex',alignItems:'center',gap:5 }}>
                    <span className="material-symbols-outlined" style={{fontSize:13}}>person</span>
                    Posted by <strong style={{color:'var(--text-primary)'}}>{job.createdBy.fname} {job.createdBy.lname}</strong>
                    {job.createdBy.company && ` · ${job.createdBy.company}`}
                  </div>
                )}
                <div className="job-card-footer">
                  <span className="job-card-date">{new Date(job.createdAt).toLocaleDateString()}</span>
                  <button className="btn btn-primary btn-sm" onClick={() => { setApplyModal(job); setSelectedCv('') }}>Apply Now</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {applyModal && (
        <div className="modal-overlay" onClick={() => setApplyModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Apply — {applyModal.title}</h3>
              <button className="modal-close" onClick={() => setApplyModal(null)}>✕</button>
            </div>
            {cvs.length === 0 ? (
              <div className="empty-state" style={{padding:'24px 0'}}>
                <div className="empty-state-sub">Upload a CV first from the "My CVs" section.</div>
              </div>
            ) : (
              <>
                <div className="form-group" style={{marginBottom:22}}>
                  <label className="form-label">Choose CV to submit</label>
                  <select className="form-select" value={selectedCv} onChange={e => setSelectedCv(e.target.value)}>
                    <option value="">— Select a CV —</option>
                    {cvs.map(cv => <option key={cv._id} value={cv._id}>{cv.fileName}</option>)}
                  </select>
                </div>
                <div className="flex gap-10" style={{justifyContent:'flex-end'}}>
                  <button className="btn btn-ghost" onClick={() => setApplyModal(null)}>Cancel</button>
                  <button className="btn btn-primary" onClick={submitApply} disabled={!selectedCv}>Submit Application</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
