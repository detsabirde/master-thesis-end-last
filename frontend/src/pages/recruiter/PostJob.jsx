import { useState } from 'react'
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
  'Aïn Témouchent','Ghardaïa','Relizane','Timimoun','Bordj Badji Mokhtar',
  'Ouled Djellal','Béni Abbès','In Salah','In Guezzam','Touggourt','Djanet',
  "El M'Ghair",'El Meniaa',
]

const SECTORS = [
  'Technology','Finance','Healthcare','Education','Construction','Retail',
  'Manufacturing','Logistics','Energy','Telecommunications','Media','Agriculture',
  'Tourism','Real Estate','Legal','Consulting','Other',
]

const CONTRACT_TYPES = ['CDI','CDD','Freelance','Internship','Part-time']
const EXP_LEVELS     = ['Junior','Mid','Senior','Executive']

export default function PostJob() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '', description: '', requiredSkills: '',
    contractType: 'CDI', experienceLevel: 'Mid',
    sector: '', salaryMin: '', salaryMax: '',
    deadline: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState(false)

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/jobs', {
        title:           form.title,
        description:     form.description,
        requiredSkills:  form.requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
        contractType:    form.contractType,
        experienceLevel: form.experienceLevel,
        sector:          form.sector,
        salaryRange: {
          min: form.salaryMin ? parseInt(form.salaryMin) : null,
          max: form.salaryMax ? parseInt(form.salaryMax) : null,
          currency: 'DZD',
        },
        deadline: form.deadline || null,
      })
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post job.')
    } finally { setLoading(false) }
  }

  if (success) return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content" style={{ display:'grid', placeItems:'center', minHeight:'60vh' }}>
        <div className="card" style={{ textAlign:'center', maxWidth:460, padding:48 }}>
          <div style={{ width:64, height:64, background:'var(--success-bg)', border:'1px solid rgba(16,185,129,0.25)', borderRadius:'50%', display:'grid', placeItems:'center', margin:'0 auto 20px' }}>
            <span className="material-symbols-outlined" style={{ fontSize:32, color:'var(--success)', fontVariationSettings:"'FILL' 1" }}>check_circle</span>
          </div>
          <h2 style={{ fontFamily:'var(--font-headline)', fontSize:22, fontWeight:800, marginBottom:12 }}>
            Job Submitted for Review
          </h2>
          <p style={{ fontSize:14, color:'var(--text-secondary)', lineHeight:1.7, marginBottom:28 }}>
            Your job posting is now in the admin approval queue. It will appear to candidates once approved — usually within 24 hours.
          </p>
          <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
            <button className="btn btn-ghost" onClick={() => { setSuccess(false); setForm({ title:'', description:'', requiredSkills:'', contractType:'CDI', experienceLevel:'Mid', sector:'', salaryMin:'', salaryMax:'', deadline:'' }) }}>
              Post Another
            </button>
            <button className="btn btn-primary" onClick={() => navigate('/my-jobs')}>
              View My Jobs
            </button>
          </div>
        </div>
      </main>
    </div>
  )

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/my-jobs')} style={{ marginBottom: 16 }}>
          <span className="material-symbols-outlined" style={{ fontSize:16 }}>arrow_back</span>
          Back
        </button>
        <div className="page-header">
          <h1>Post a Job</h1>
          <p>Fill in the details — your listing goes through admin review before going live</p>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:24, alignItems:'start' }}>
          <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={submit}>
              {/* ── Core Info ──────────────────────────────── */}
              <div className="card" style={{ marginBottom:20 }}>
                <div className="pj-section-title">
                  <span className="material-symbols-outlined">description</span>
                  Job Information
                </div>
                <div className="form-stack">
                  <div className="form-group">
                    <label className="form-label">Job Title *</label>
                    <input className="form-input" name="title" placeholder="e.g. Senior Backend Developer"
                      value={form.title} onChange={handle} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Job Description *</label>
                    <textarea className="form-textarea" name="description" style={{ minHeight:180 }}
                      placeholder="Describe responsibilities, requirements, and what makes this role exciting…"
                      value={form.description} onChange={handle} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Required Skills</label>
                    <input className="form-input" name="requiredSkills"
                      placeholder="Node.js, React, Docker  (comma-separated)"
                      value={form.requiredSkills} onChange={handle} />
                    <span style={{ fontSize:12, color:'var(--text-muted)', marginTop:4, display:'block' }}>
                      Used by the AI matching engine to rank candidates
                    </span>
                  </div>
                </div>
              </div>

              {/* ── Job Details ────────────────────────────── */}
              <div className="card" style={{ marginBottom:20 }}>
                <div className="pj-section-title">
                  <span className="material-symbols-outlined">work</span>
                  Job Details
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                  <div className="form-group">
                    <label className="form-label">Contract Type</label>
                    <select className="form-select" name="contractType" value={form.contractType} onChange={handle}>
                      {CONTRACT_TYPES.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Experience Level</label>
                    <select className="form-select" name="experienceLevel" value={form.experienceLevel} onChange={handle}>
                      {EXP_LEVELS.map(l => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sector / Industry</label>
                    <select className="form-select" name="sector" value={form.sector} onChange={handle}>
                      <option value="">— Select sector —</option>
                      {SECTORS.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Application Deadline</label>
                    <input className="form-input" type="date" name="deadline" value={form.deadline} onChange={handle} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Min. Salary (DZD / month)</label>
                    <input className="form-input" type="number" name="salaryMin" placeholder="e.g. 80000"
                      value={form.salaryMin} onChange={handle} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Max. Salary (DZD / month)</label>
                    <input className="form-input" type="number" name="salaryMax" placeholder="e.g. 150000"
                      value={form.salaryMax} onChange={handle} />
                  </div>
                </div>
              </div>

              {/* ── Location Info (Inherited) ────────────────── */}
              <div className="card" style={{ marginBottom:20, background:'var(--glass-01)' }}>
                <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                  <span className="material-symbols-outlined" style={{ color:'var(--accent)', fontSize:20 }}>location_on</span>
                  <div style={{ fontSize:13, color:'var(--text-secondary)' }}>
                    <strong>Note:</strong> This job's location will automatically be set to your company's headquarters as defined in your profile.
                  </div>
                </div>
              </div>

              <div style={{ display:'flex', gap:12 }}>
                <button type="button" className="btn btn-ghost" onClick={() => navigate('/my-jobs')}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <><span className="spinner" /> Submitting…</> : <>
                    <span className="material-symbols-outlined" style={{ fontSize:17 }}>send</span>
                    Submit for Review
                  </>}
                </button>
              </div>
            </form>
          </div>

          {/* Tips sidebar */}
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div className="card" style={{ background:'var(--glass-01)' }}>
              <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, fontSize:15, marginBottom:16 }}>
                Tips for better AI matching
              </div>
              {[
                { icon:'psychology', tip:'List specific technical skills — the AI uses these for exact vector matching.' },
                { icon:'description', tip:'Write a detailed description. More context = better NLP similarity scores.' },
                { icon:'bolt', tip:'Use industry-standard names (e.g. "Node.js" not "NodeJS").' },
                { icon:'location_on', tip:'Adding coordinates lets your job appear on the visual map search.' },
              ].map((t, i) => (
                <div key={i} style={{ display:'flex', gap:12, marginBottom:14, alignItems:'flex-start' }}>
                  <span className="material-symbols-outlined" style={{ fontSize:18, color:'var(--accent)', flexShrink:0, marginTop:2 }}>{t.icon}</span>
                  <span style={{ fontSize:13, color:'var(--text-secondary)', lineHeight:1.6 }}>{t.tip}</span>
                </div>
              ))}
            </div>

            <div className="card" style={{ background:'var(--warning-bg)', borderColor:'rgba(245,158,11,0.2)' }}>
              <div style={{ display:'flex', gap:10, alignItems:'flex-start' }}>
                <span className="material-symbols-outlined" style={{ fontSize:20, color:'var(--warning)', flexShrink:0, marginTop:2 }}>pending</span>
                <div>
                  <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, fontSize:13, color:'var(--warning)', marginBottom:4 }}>
                    Pending Admin Review
                  </div>
                  <div style={{ fontSize:12, color:'var(--text-secondary)', lineHeight:1.65 }}>
                    All job posts are reviewed before going live to ensure quality. This usually takes less than 24 hours.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
