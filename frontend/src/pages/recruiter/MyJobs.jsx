import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Topnav from '../../components/Topnav'
import api from '../../api/axios'

const WILAYAS = [
  'Adrar','Chlef','Laghouat','Oum El Bouaghi','Batna','Béjaïa','Biskra','Béchar',
  'Blida','Bouira','Tamanrasset','Tébessa','Tlemcen','Tiaret','Tizi Ouzou','Alger',
  'Djelfa','Jijel','Sétif','Saïda','Skikda','Sidi Bel Abbès','Annaba','Guelma',
  'Constantine','Médéa','Mostaganem',"M'Sila",'Mascara','Ouargla','Oran','El Bayadh',
  'Illizi','Bordj Bou Arreridj','Boumerdès','El Tarf','Tindouf','Tissemsilt',
  'El Oued','Khenchela','Souk Ahras','Tipaza','Mila','Aïn Defla','Naâma',
  'Aïn Témouchent','Ghardaïa','Relizane','Timimoun','Touggourt',
]
const SECTORS = [
  'Technology','Finance','Healthcare','Education','Construction','Retail',
  'Manufacturing','Logistics','Energy','Telecommunications','Media','Agriculture',
  'Tourism','Real Estate','Legal','Consulting','Other',
]
const CONTRACT_TYPES = ['CDI','CDD','Freelance','Internship','Part-time']
const EXP_LEVELS     = ['Junior','Mid','Senior','Executive']

const EMPTY_EDIT = {
  title:'', description:'', requiredSkills:'',
  contractType:'CDI', experienceLevel:'Mid', sector:'',
  salaryMin:'', salaryMax:'',
  deadline:'',
}

export default function MyJobs() {
  const navigate = useNavigate()
  const [jobs, setJobs]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [editModal, setEditModal] = useState(null)
  const [editForm, setEditForm] = useState(EMPTY_EDIT)
  const [saving, setSaving]     = useState(false)
  const [msg, setMsg]           = useState({ type:'', text:'' })

  const fetchJobs = () => {
    api.get('/jobs').then(r => setJobs(r.data)).finally(() => setLoading(false))
  }
  useEffect(() => { fetchJobs() }, [])

  const openEdit = (job) => {
    setEditForm({
      title:           job.title           || '',
      description:     job.description     || '',
      requiredSkills:  (job.requiredSkills || []).join(', '),
      contractType:    job.contractType    || 'CDI',
      experienceLevel: job.experienceLevel || 'Mid',
      sector:          job.sector          || '',
      salaryMin:       job.salaryRange?.min  != null ? String(job.salaryRange.min)  : '',
      salaryMax:       job.salaryRange?.max  != null ? String(job.salaryRange.max)  : '',
      deadline:        job.deadline ? job.deadline.split('T')[0] : '',
    })
    setEditModal(job)
  }

  const ef = (key) => (e) => setEditForm(f => ({ ...f, [key]: e.target.value }))

  const saveEdit = async () => {
    setSaving(true)
    try {
      await api.put(`/jobs/${editModal._id}`, {
        title:           editForm.title,
        description:     editForm.description,
        requiredSkills:  editForm.requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
        contractType:    editForm.contractType,
        experienceLevel: editForm.experienceLevel,
        sector:          editForm.sector,
        salaryRange: {
          min:      editForm.salaryMin ? parseInt(editForm.salaryMin)  : null,
          max:      editForm.salaryMax ? parseInt(editForm.salaryMax)  : null,
          currency: 'DZD',
        },
        deadline: editForm.deadline || null,
      })
      setMsg({ type:'success', text:'Job updated sent for re-approval.' })
      setEditModal(null)
      fetchJobs()
    } catch (err) {
      setMsg({ type:'error', text: err.response?.data?.message || 'Update failed.' })
    } finally { setSaving(false) }
  }

  const deleteJob = async (id) => {
    if (!confirm('Delete this job? All applications will be lost.')) return
    await api.delete(`/jobs/${id}`)
    setJobs(jobs.filter(j => j._id !== id))
    setMsg({ type:'success', text:'Job deleted.' })
  }

  const toggleJobStatus = async (id) => {
    try {
      const { data } = await api.patch(`/jobs/${id}/toggle-status`)
      setJobs(jobs.map(j => j._id === id ? { ...j, isOpen: data.job.isOpen } : j))
      setMsg({ type:'success', text: data.message })
    } catch (err) {
      setMsg({ type:'error', text: err.response?.data?.message || 'Failed to update status.' })
    }
  }

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">
        <div className="flex-between" style={{ marginBottom: 32 }}>
          <div>
            <h1 style={{ fontFamily:'var(--font-headline)', fontSize:28, fontWeight:800, color:'var(--text-primary)', letterSpacing:'-0.03em' }}>My Jobs</h1>
            <p style={{ color:'var(--text-secondary)', marginTop:4, fontSize:14 }}>Manage your postings and review applicants</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/post-job')}>
            <span className="material-symbols-outlined" style={{ fontSize:16 }}>add</span>
            Post New Job
          </button>
        </div>

        {msg.text && <div className={`alert alert-${msg.type}`} style={{ marginBottom:24 }}>{msg.text}</div>}

        {loading ? (
          <div className="empty-state"><div className="spinner" style={{ width:28, height:28 }} /></div>
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">💼</div>
            <div className="empty-state-title">No jobs posted yet</div>
            <div className="empty-state-sub">Create your first job offer to start receiving applications</div>
          </div>
        ) : (
          <div className="card-grid card-grid-2">
            {jobs.map(job => (
              <div className="job-card" key={job._id}>
                {/* Header row */}
                <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:10 }}>
                  <div className="job-card-title">{job.title}</div>
                  <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                    {job.deadline && new Date(job.deadline) < new Date() && (
                      <span className="badge badge-rejected" style={{ fontSize:11 }}>Expired</span>
                    )}
                    {!job.isOpen && (
                      <span className="badge badge-default" style={{ fontSize:11 }}>Closed</span>
                    )}
                    <span className={`job-status-${job.status || 'pending'}`}>
                      {job.status === 'approved' ? 'Live'
                       : job.status === 'rejected' ? '✗ Rejected'
                       : '⏳ Pending'}
                    </span>
                  </div>
                </div>

                {/* Rejection reason */}
                {job.status === 'rejected' && job.rejectionReason && (
                  <div style={{ padding:'8px 12px', background:'var(--error-bg)', border:'1px solid rgba(244,63,94,0.2)', borderRadius:'var(--radius-sm)', fontSize:12, color:'var(--error)', display:'flex', gap:6, alignItems:'flex-start' }}>
                    <span className="material-symbols-outlined" style={{ fontSize:13, flexShrink:0 }}>info</span>
                    {job.rejectionReason}
                  </div>
                )}

                {/* Meta chips */}
                <div style={{ display:'flex', gap:7, flexWrap:'wrap' }}>
                  {job.contractType && <span className="jd-meta-chip" style={{ fontSize:11 }}>{job.contractType}</span>}
                  {job.location?.wilaya && (
                    <span className="jd-meta-chip" style={{ fontSize:11 }}>
                      <span className="material-symbols-outlined" style={{ fontSize:11 }}>location_on</span>
                      {job.location.wilaya}
                    </span>
                  )}
                  {job.sector && <span className="jd-meta-chip" style={{ fontSize:11 }}>{job.sector}</span>}
                  {/* Map pin indicator */}
                  {job.coordinates?.lat
                    ? <span className="jd-meta-chip" style={{ fontSize:11, color:'var(--success)', borderColor:'rgba(16,185,129,0.3)' }}>📍 On map</span>
                    : <span className="jd-meta-chip" style={{ fontSize:11, color:'var(--text-muted)' }}>No map pin</span>
                  }
                </div>

                <div className="job-card-desc">{job.description}</div>
                {job.requiredSkills?.length > 0 && (
                  <div className="job-card-skills">
                    {job.requiredSkills.slice(0, 4).map(s => <span key={s} className="skill-tag">{s}</span>)}
                  </div>
                )}
                <div className="job-card-footer">
                  <span className="job-card-date">{new Date(job.createdAt).toLocaleDateString()}</span>
                  <div className="flex gap-8">
                    {job.status === 'approved' && (
                      <>
                        <button className="btn btn-secondary btn-sm" onClick={() => toggleJobStatus(job._id)}>
                          <span className="material-symbols-outlined" style={{ fontSize:14 }}>{job.isOpen ? 'block' : 'check_circle'}</span>
                          {job.isOpen ? 'Close Job' : 'Re-open Job'}
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/applicants/${job._id}`)}>
                          <span className="material-symbols-outlined" style={{ fontSize:14 }}>group</span>
                          Applicants
                        </button>
                      </>
                    )}
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(job)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteJob(job._id)}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ── Full Edit Modal ─────────────────────────────── */}
      {editModal && (
        <div className="modal-overlay" onClick={() => setEditModal(null)}>
          <div className="modal" style={{ maxWidth:700, maxHeight:'90vh', overflowY:'auto' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Edit Job {editModal.title}</h3>
              <button className="modal-close" onClick={() => setEditModal(null)}>✕</button>
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

              {/* Job Info */}
              <div>
                <div className="pj-section-title">
                  <span className="material-symbols-outlined">description</span> Job Information
                </div>
                <div className="form-stack">
                  <div className="form-group">
                    <label className="form-label">Job Title *</label>
                    <input className="form-input" value={editForm.title} onChange={ef('title')} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description *</label>
                    <textarea className="form-textarea" style={{ minHeight:130 }} value={editForm.description} onChange={ef('description')} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Required Skills</label>
                    <input className="form-input" placeholder="Node.js, React, Docker  (comma-separated)"
                      value={editForm.requiredSkills} onChange={ef('requiredSkills')} />
                  </div>
                </div>
              </div>

              {/* Job Details */}
              <div>
                <div className="pj-section-title">
                  <span className="material-symbols-outlined">work</span> Job Details
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                  <div className="form-group">
                    <label className="form-label">Contract Type</label>
                    <select className="form-select" value={editForm.contractType} onChange={ef('contractType')}>
                      {CONTRACT_TYPES.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Experience Level</label>
                    <select className="form-select" value={editForm.experienceLevel} onChange={ef('experienceLevel')}>
                      {EXP_LEVELS.map(l => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sector</label>
                    <select className="form-select" value={editForm.sector} onChange={ef('sector')}>
                      <option value="">Select sector </option>
                      {SECTORS.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Deadline</label>
                    <input className="form-input" type="date" value={editForm.deadline} onChange={ef('deadline')} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Min. Salary (DZD)</label>
                    <input className="form-input" type="number" value={editForm.salaryMin} onChange={ef('salaryMin')} placeholder="e.g. 80000" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Max. Salary (DZD)</label>
                    <input className="form-input" type="number" value={editForm.salaryMax} onChange={ef('salaryMax')} placeholder="e.g. 150000" />
                  </div>
                </div>
              </div>

              {/* ── Location Info (Inherited) ────────────────── */}
              <div className="card" style={{ marginBottom:20, background:'var(--glass-01)' }}>
                <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                  <span className="material-symbols-outlined" style={{ color:'var(--accent)', fontSize:20 }}>location_on</span>
                  <div style={{ fontSize:13, color:'var(--text-secondary)' }}>
                    <strong>Note:</strong> The location for this job is bound to your company's headquarters in your profile. To change it, update your company location.
                  </div>
                </div>
              </div>

              <div className="flex gap-10" style={{ justifyContent:'flex-end', paddingTop:4, borderTop:'1px solid var(--glass-border)' }}>
                <button className="btn btn-ghost" onClick={() => setEditModal(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={saveEdit} disabled={saving}>
                  {saving ? <><span className="spinner" /> Saving…</> : <>
                    <span className="material-symbols-outlined" style={{ fontSize:16 }}>send</span>
                    Save &amp; Re-submit
                  </>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
