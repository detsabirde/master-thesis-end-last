import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import Topnav from '../../components/Topnav'
import api from '../../api/axios'

const resolveUrl = (src) => {
  if (!src) return null
  if (src.startsWith('http')) return src
  return `http://localhost:8080${src}`
}

// Fix Leaflet icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const CONTRACT_COLORS = {
  CDI:'#10b981', CDD:'#f59e0b', Freelance:'#8b5cf6',
  Internship:'#3b82f6', 'Part-time':'#ec4899',
}
const EXP_COLORS = {
  Junior:'#3b82f6', Mid:'#10b981', Senior:'#f59e0b', Executive:'#ec4899',
}

export default function JobDetail() {
  const { id }     = useParams()
  const navigate   = useNavigate()
  const [job, setJob]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [cvs, setCvs]       = useState([])
  const [selectedCv, setSelectedCv] = useState('')
  const [applying, setApplying] = useState(false)
  const [msg, setMsg]       = useState({ type:'', text:'' })
  const [showApply, setShowApply] = useState(false)

  useEffect(() => {
    Promise.all([api.get(`/jobs/${id}`), api.get('/cv/mycvs')])
      .then(([j, c]) => { setJob(j.data); setCvs(c.data) })
      .catch(() => navigate('/jobs'))
      .finally(() => setLoading(false))
  }, [id, navigate])

  const submitApply = async () => {
    if (!selectedCv) return
    setApplying(true)
    try {
      await api.post(`/applications/${id}`, { cvId: selectedCv })
      setMsg({ type:'success', text:'Application submitted! Good luck! 🎉' })
      setShowApply(false)
    } catch (err) {
      setMsg({ type:'error', text: err.response?.data?.message || 'Failed.' })
    } finally { setApplying(false) }
  }

  if (loading) return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content" style={{ display:'grid', placeItems:'center', minHeight:'60vh' }}>
        <div className="spinner" style={{ width:36, height:36 }} />
      </main>
    </div>
  )

  if (!job) return null

  const company = job.createdBy || {}
  const contractColor = CONTRACT_COLORS[job.contractType] || '#7c3aed'
  const expColor      = EXP_COLORS[job.experienceLevel]   || '#7c3aed'
  const hasCoords     = job.coordinates?.lat && job.coordinates?.lng
  const mapsUrl = hasCoords
    ? `https://www.google.com/maps?q=${job.coordinates.lat},${job.coordinates.lng}`
    : `https://www.google.com/maps/search/${encodeURIComponent([job.location?.wilaya, job.location?.city, 'Algeria'].filter(Boolean).join(' '))}`

  const isClosed = !job.isOpen || (job.deadline && new Date(job.deadline) < new Date());

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">

        {/* Back */}
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/jobs')} style={{ marginBottom: 24 }}>
          <span className="material-symbols-outlined" style={{ fontSize:16 }}>arrow_back</span>
          Back to Jobs
        </button>

        {msg.text && (
          <div className={`alert alert-${msg.type}`} style={{ marginBottom: 20 }}>
            {msg.text}
          </div>
        )}

        <div style={{ display:'grid', gridTemplateColumns:'1fr 360px', gap:24, alignItems:'start' }}>

          {/* ── Main column ──────────────────────────────── */}
          <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

            {/* Job header card */}
            <div className="card" style={{ padding: 32 }}>
              <div style={{ display:'flex', alignItems:'flex-start', gap:18, marginBottom:24 }}>
                {/* Company logo */}
                <div className="jd-company-logo" style={{ position: 'relative', background: company.avatarColor || '#7c3aed' }}>
                  <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: 18 }}>
                    {(company.company || 'Co').slice(0, 2).toUpperCase()}
                  </span>
                  {company.companyLogo && (
                    <img src={resolveUrl(company.companyLogo)} alt={company.company} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => e.target.style.display = 'none'} />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <h1 style={{ fontFamily:'var(--font-headline)', fontSize:26, fontWeight:800, letterSpacing:'-0.03em', marginBottom:6 }}>
                    {job.title}
                  </h1>
                  <Link to={`/company/${company._id}`} className="jd-company-link">
                    <span className="material-symbols-outlined" style={{ fontSize:15 }}>domain</span>
                    {company.company || `${company.fname} ${company.lname}`}
                  </Link>
                </div>
              </div>

              {/* Meta chips */}
              <div style={{ display:'flex', flexWrap:'wrap', gap:10, marginBottom:28 }}>
                <span className="jd-meta-chip" style={{ color: contractColor, background: contractColor+'18', borderColor: contractColor+'40' }}>
                  <span className="material-symbols-outlined" style={{ fontSize:13 }}>contract</span>
                  {job.contractType}
                </span>
                <span className="jd-meta-chip" style={{ color: expColor, background: expColor+'18', borderColor: expColor+'40' }}>
                  <span className="material-symbols-outlined" style={{ fontSize:13 }}>trending_up</span>
                  {job.experienceLevel}
                </span>
                {job.location?.wilaya && (
                  <span className="jd-meta-chip">
                    <span className="material-symbols-outlined" style={{ fontSize:13 }}>location_on</span>
                    {job.location.wilaya}{job.location.city ? ` · ${job.location.city}` : ''}
                  </span>
                )}
                {job.sector && (
                  <span className="jd-meta-chip">
                    <span className="material-symbols-outlined" style={{ fontSize:13 }}>category</span>
                    {job.sector}
                  </span>
                )}
                {job.salaryRange?.min && (
                  <span className="jd-meta-chip" style={{ color:'var(--success)', background:'var(--success-bg)', borderColor:'rgba(16,185,129,0.3)' }}>
                    <span className="material-symbols-outlined" style={{ fontSize:13 }}>payments</span>
                    {job.salaryRange.min.toLocaleString()} – {job.salaryRange.max?.toLocaleString() || '…'} {job.salaryRange.currency}
                  </span>
                )}
                {job.deadline && (
                  <span className="jd-meta-chip" style={{ color:'var(--warning)', background:'var(--warning-bg)', borderColor:'rgba(245,158,11,0.3)' }}>
                    <span className="material-symbols-outlined" style={{ fontSize:13 }}>schedule</span>
                    Deadline: {new Date(job.deadline).toLocaleDateString()}
                  </span>
                )}
              </div>

              {/* Skills */}
              {job.requiredSkills?.length > 0 && (
                <div style={{ marginBottom:28 }}>
                  <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--text-muted)', marginBottom:10 }}>
                    Required Skills
                  </div>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:7 }}>
                    {job.requiredSkills.map(s => (
                      <span key={s} className="skill-tag">{s}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--text-muted)', marginBottom:12 }}>
                Job Description
              </div>
              <div style={{ fontSize:14, color:'var(--text-secondary)', lineHeight:1.85, whiteSpace:'pre-wrap' }}>
                {job.description}
              </div>
            </div>

            {/* Apply section */}
            {isClosed ? (
              <div className="card" style={{ background: 'var(--warning-bg)', borderColor: 'rgba(245,158,11,0.3)', color: 'var(--warning)', padding: '16px 20px', display: 'flex', gap: 10, alignItems: 'center' }}>
                <span className="material-symbols-outlined">block</span>
                <div style={{ fontSize: 14, fontWeight: 500 }}>This job is no longer available.</div>
              </div>
            ) : !showApply ? (
              <button
                className="btn btn-primary"
                style={{ alignSelf:'flex-start', padding:'12px 32px', fontSize:15 }}
                onClick={() => setShowApply(true)}
              >
                <span className="material-symbols-outlined">send</span>
                Apply for this job
              </button>
            ) : (
              <div className="card">
                <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, fontSize:16, marginBottom:18 }}>
                  Submit Your Application
                </div>
                {cvs.length === 0 ? (
                  <div style={{ color:'var(--text-muted)', fontSize:14 }}>
                    Please <Link to="/upload-cv" style={{ color:'var(--accent-text)' }}>upload a CV</Link> before applying.
                  </div>
                ) : (
                  <>
                    <div className="form-group" style={{ marginBottom:18 }}>
                      <label className="form-label">Choose your CV</label>
                      <select className="form-select" value={selectedCv} onChange={e => setSelectedCv(e.target.value)}>
                        <option value="">Select a CV </option>
                        {cvs.map(cv => <option key={cv._id} value={cv._id}>{cv.fileName}</option>)}
                      </select>
                    </div>
                    <div style={{ display:'flex', gap:10 }}>
                      <button className="btn btn-ghost" onClick={() => setShowApply(false)}>Cancel</button>
                      <button className="btn btn-primary" onClick={submitApply} disabled={!selectedCv || applying}>
                        {applying ? <><span className="spinner" /> Submitting…</> : 'Submit Application'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* ── Sidebar ───────────────────────────────────── */}
          <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

            {/* Company info card */}
            <div className="card">
              <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--text-muted)', marginBottom:14 }}>
                About the Company
              </div>
              {company.companyAbout && (
                <p style={{ fontSize:13, color:'var(--text-secondary)', lineHeight:1.75, marginBottom:14 }}>
                  {company.companyAbout}
                </p>
              )}
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {company.companySector && (
                  <div className="jd-company-meta-row">
                    <span className="material-symbols-outlined" style={{ fontSize:16, color:'var(--text-muted)' }}>category</span>
                    <span style={{ color:'var(--text-secondary)', fontSize:13 }}>{company.companySector}</span>
                  </div>
                )}
                {company.companySize && (
                  <div className="jd-company-meta-row">
                    <span className="material-symbols-outlined" style={{ fontSize:16, color:'var(--text-muted)' }}>group</span>
                    <span style={{ color:'var(--text-secondary)', fontSize:13 }}>{company.companySize} employees</span>
                  </div>
                )}
                {company.companyWilaya && (
                  <div className="jd-company-meta-row">
                    <span className="material-symbols-outlined" style={{ fontSize:16, color:'var(--text-muted)' }}>location_on</span>
                    <span style={{ color:'var(--text-secondary)', fontSize:13 }}>{company.companyWilaya}</span>
                  </div>
                )}
                {company.companyWebsite && (
                  <div className="jd-company-meta-row">
                    <span className="material-symbols-outlined" style={{ fontSize:16, color:'var(--text-muted)' }}>language</span>
                    <a href={company.companyWebsite} target="_blank" rel="noreferrer"
                       style={{ color:'var(--accent-text)', fontSize:13 }}>
                      {company.companyWebsite.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                )}
              </div>
              <Link to={`/company/${company._id}`} className="btn btn-ghost btn-sm" style={{ marginTop: 16, width:'100%', justifyContent:'center' }}>
                View Full Profile
              </Link>
            </div>

            {/* Map location card */}
            <div className="card" style={{ padding: 0, overflow:'hidden' }}>
              <div style={{ padding:'16px 20px 12px', borderBottom:'1px solid var(--glass-border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, fontSize:14 }}>
                  <span className="material-symbols-outlined" style={{ fontSize:16, verticalAlign:'middle', marginRight:6, color:'var(--accent-text)' }}>location_on</span>
                  Job Location
                </div>
                <a href={mapsUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm" style={{ fontSize:11 }}>
                  <span className="material-symbols-outlined" style={{ fontSize:13 }}>open_in_new</span>
                  Open in Maps
                </a>
              </div>

              {hasCoords ? (
                <div style={{ height: 220 }}>
                  <MapContainer
                    center={[job.coordinates.lat, job.coordinates.lng]}
                    zoom={13}
                    style={{ height:'100%', width:'100%' }}
                    zoomControl={false}
                    dragging={false}
                    scrollWheelZoom={false}
                    doubleClickZoom={false}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution=""
                    />
                    <Marker position={[job.coordinates.lat, job.coordinates.lng]}>
                      <Popup>{job.title} {company.company}</Popup>
                    </Marker>
                  </MapContainer>
                </div>
              ) : (
                <div style={{ height:120, display:'grid', placeItems:'center', background:'var(--glass-01)', color:'var(--text-muted)', fontSize:13 }}>
                  <div style={{ textAlign:'center' }}>
                    <span className="material-symbols-outlined" style={{ fontSize:28, display:'block', marginBottom:6 }}>map</span>
                    {job.location?.wilaya || 'Location not specified'}
                  </div>
                </div>
              )}

              <div style={{ padding:'12px 20px' }}>
                <div style={{ fontSize:13, color:'var(--text-secondary)', display:'flex', alignItems:'center', gap:6 }}>
                  <span className="material-symbols-outlined" style={{ fontSize:15, color:'var(--accent-text)' }}>location_on</span>
                  {[job.location?.address, job.location?.city, job.location?.wilaya].filter(Boolean).join(', ') || 'Algeria'}
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="card" style={{ padding:'16px 20px' }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div>
                  <div style={{ fontSize:11, color:'var(--text-muted)', marginBottom:4 }}>Posted</div>
                  <div style={{ fontSize:13, fontWeight:600 }}>{new Date(job.createdAt).toLocaleDateString()}</div>
                </div>
                <div>
                  <div style={{ fontSize:11, color:'var(--text-muted)', marginBottom:4 }}>Views</div>
                  <div style={{ fontSize:13, fontWeight:600 }}>{job.views || 0}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
