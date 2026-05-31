import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import Topnav from '../../components/Topnav'
import api from '../../api/axios'

const resolveUrl = (src) => {
  if (!src) return null
  if (src.startsWith('http')) return src
  return `http://localhost:8080${src}`
}

const CONTRACT_COLORS = {
  CDI:'#10b981', CDD:'#f59e0b', Freelance:'#8b5cf6',
  Internship:'#3b82f6', 'Part-time':'#ec4899',
}

const WILAYAS = [
  'Adrar','Chlef','Laghouat','Oum El Bouaghi','Batna','Béjaïa','Biskra','Béchar',
  'Blida','Bouira','Tamanrasset','Tébessa','Tlemcen','Tiaret','Tizi Ouzou','Alger',
  'Djelfa','Jijel','Sétif','Saïda','Skikda','Sidi Bel Abbès','Annaba','Guelma',
  'Constantine','Médéa','Mostaganem',"M'Sila",'Mascara','Ouargla','Oran','El Bayadh',
  'Illizi','Bordj Bou Arreridj','Boumerdès','El Tarf','Tindouf','Tissemsilt',
  'El Oued','Khenchela','Souk Ahras','Tipaza','Mila','Aïn Defla','Naâma',
  'Aïn Témouchent','Ghardaïa','Relizane',
]

const SECTORS = [
  'Technology','Finance','Healthcare','Education','Construction','Retail',
  'Manufacturing','Logistics','Energy','Telecommunications','Media','Agriculture',
  'Tourism','Real Estate','Legal','Consulting',
]

export default function BrowseJobs() {
  const [jobs, setJobs]     = useState([])
  const [saved, setSaved]   = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [msg, setMsg]       = useState({ type:'', text:'' })
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({ wilaya:'', sector:'', contractType:'', experienceLevel:'' })

  useEffect(() => {
    Promise.all([api.get('/jobs'), api.get('/saved-jobs')])
      .then(([j, s]) => {
        setJobs(j.data)
        setSaved(new Set(s.data.map(sj => sj._id)))
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return jobs.filter(j => {
      const matchQ = !q ||
        j.title.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        (j.requiredSkills||[]).some(s => s.toLowerCase().includes(q)) ||
        (j.createdBy?.company||'').toLowerCase().includes(q)
      const matchW = !filters.wilaya       || j.location?.wilaya       === filters.wilaya
      const matchS = !filters.sector       || j.sector                 === filters.sector
      const matchC = !filters.contractType || j.contractType           === filters.contractType
      const matchE = !filters.experienceLevel || j.experienceLevel     === filters.experienceLevel
      return matchQ && matchW && matchS && matchC && matchE
    })
  }, [jobs, search, filters])

  const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: f[key] === val ? '' : val }))
  const clearAll  = () => { setFilters({ wilaya:'', sector:'', contractType:'', experienceLevel:'' }); setSearch('') }
  const hasFilter = search || Object.values(filters).some(Boolean)

  const toggleSave = async (jobId) => {
    if (saved.has(jobId)) {
      await api.delete(`/saved-jobs/${jobId}`)
      setSaved(prev => { const n = new Set(prev); n.delete(jobId); return n })
    } else {
      await api.post(`/saved-jobs/${jobId}`)
      setSaved(prev => new Set([...prev, jobId]))
    }
  }

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">

        {/* Header */}
        <div className="flex-between" style={{ marginBottom:24 }}>
          <div className="page-header" style={{ marginBottom:0 }}>
            <h1>Browse Jobs</h1>
            <p>Find opportunities that match your profile {jobs.length} positions available</p>
          </div>
          <Link to="/jobs/map" className="btn btn-ghost btn-sm">
            <span className="material-symbols-outlined" style={{ fontSize:16 }}>map</span>
            Map View
          </Link>
        </div>

        {msg.text && <div className={`alert alert-${msg.type}`} style={{ marginBottom:20 }}>{msg.text}</div>}

        {/* Filter bar */}
        <div className="browse-filter-bar">
          <div style={{ position:'relative', flex:1 }}>
            <span className="material-symbols-outlined" style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', fontSize:17, color:'var(--text-muted)', pointerEvents:'none' }}>search</span>
            <input className="form-input" placeholder="Search jobs, skills, companies…"
              value={search} onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft:38 }} />
          </div>
          <select className="form-select" style={{ minWidth:140 }}
            value={filters.wilaya} onChange={e => setFilter('wilaya', e.target.value)}>
            <option value="">All Wilayas</option>
            {WILAYAS.map(w => <option key={w}>{w}</option>)}
          </select>
          <select className="form-select" style={{ minWidth:140 }}
            value={filters.sector} onChange={e => setFilter('sector', e.target.value)}>
            <option value="">All Sectors</option>
            {SECTORS.map(s => <option key={s}>{s}</option>)}
          </select>
          <select className="form-select" style={{ minWidth:130 }}
            value={filters.contractType} onChange={e => setFilter('contractType', e.target.value)}>
            <option value="">All Contracts</option>
            {['CDI','CDD','Freelance','Internship','Part-time'].map(c => <option key={c}>{c}</option>)}
          </select>
          <select className="form-select" style={{ minWidth:120 }}
            value={filters.experienceLevel} onChange={e => setFilter('experienceLevel', e.target.value)}>
            <option value="">All Levels</option>
            {['Junior','Mid','Senior','Executive'].map(l => <option key={l}>{l}</option>)}
          </select>
          {hasFilter && (
            <button className="btn btn-ghost btn-sm" onClick={clearAll}>
              <span className="material-symbols-outlined" style={{ fontSize:15 }}>close</span>
              Clear
            </button>
          )}
        </div>

        {/* Results count */}
        <div style={{ fontSize:13, color:'var(--text-muted)', marginBottom:20 }}>
          {hasFilter ? `${filtered.length} of ${jobs.length} jobs match` : `${jobs.length} jobs available`}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="empty-state"><div className="spinner" style={{ width:28, height:28 }} /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <div className="empty-state-title">{search ? 'No matching jobs' : 'No jobs available'}</div>
            <div className="empty-state-sub">{search ? 'Try adjusting your search or filters' : 'Check back later for new opportunities'}</div>
          </div>
        ) : (
          <div className="card-grid card-grid-2">
            {filtered.map(job => {
              const contractColor = CONTRACT_COLORS[job.contractType] || '#7c3aed'
              const isSaved = saved.has(job._id)

              return (
                <div className="job-card" key={job._id}>
                  {/* Header */}
                  <div style={{ display:'flex', alignItems:'flex-start', gap:14 }}>
                    {/* Company logo */}
                    <div className="browse-job-logo" style={{ position: 'relative', background: job.createdBy?.avatarColor || '#7c3aed' }}>
                      <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: 14 }}>
                        {(job.createdBy?.company || 'Co').slice(0, 2).toUpperCase()}
                      </span>
                      {job.createdBy?.companyLogo && (
                        <img src={resolveUrl(job.createdBy.companyLogo)} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => e.target.style.display = 'none'} />
                      )}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div className="job-card-title">{job.title}</div>
                      {job.createdBy && (
                        <div style={{ display:'flex', alignItems:'center', gap:4, marginTop:3 }}>
                          <Link to={`/company/${job.createdBy._id}`} className="browse-job-company-link" style={{ margin:0 }}>
                            {job.createdBy.company || `${job.createdBy.fname} ${job.createdBy.lname}`}
                          </Link>
                          {job.createdBy.isApproved && (
                            <span className="verified-badge" title="Verified Company">
                              <span className="material-symbols-outlined">check</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <button className="btn btn-ghost btn-sm" style={{ padding:'4px 8px', flexShrink:0 }}
                      onClick={() => toggleSave(job._id)}
                      title={isSaved ? 'Remove from saved' : 'Save job'}>
                      <span className="material-symbols-outlined" style={{ fontSize:18, color: isSaved ? 'var(--accent)':'var(--text-muted)', fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}>
                        bookmark
                      </span>
                    </button>
                  </div>

                  {/* Badges */}
                  <div style={{ display:'flex', flexWrap:'wrap', gap:7 }}>
                    <span className="jd-meta-chip" style={{ color: contractColor, background: contractColor+'18', borderColor: contractColor+'40', fontSize:11 }}>
                      {job.contractType}
                    </span>
                    {job.experienceLevel && (
                      <span className="jd-meta-chip" style={{ fontSize:11 }}>{job.experienceLevel}</span>
                    )}
                    {job.location?.wilaya && (
                      <span className="jd-meta-chip" style={{ fontSize:11 }}>
                        <span className="material-symbols-outlined" style={{ fontSize:11 }}>location_on</span>
                        {job.location.wilaya}
                      </span>
                    )}
                    {job.sector && (
                      <span className="jd-meta-chip" style={{ fontSize:11 }}>{job.sector}</span>
                    )}
                    {job.salaryRange?.min && (
                      <span className="jd-meta-chip" style={{ fontSize:11, color:'var(--success)', background:'var(--success-bg)', borderColor:'rgba(16,185,129,0.25)' }}>
                        {job.salaryRange.min.toLocaleString()}+ DZD
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <div className="job-card-desc">{job.description}</div>

                  {/* Skills */}
                  {job.requiredSkills?.length > 0 && (
                    <div className="job-card-skills">
                      {job.requiredSkills.slice(0, 5).map(s => <span key={s} className="skill-tag">{s}</span>)}
                      {job.requiredSkills.length > 5 && (
                        <span className="skill-tag" style={{ opacity:0.6 }}>+{job.requiredSkills.length - 5}</span>
                      )}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="job-card-footer">
                    <span className="job-card-date">{new Date(job.createdAt).toLocaleDateString()}</span>
                    <div style={{ display:'flex', gap:8 }}>
                      <Link to={`/jobs/${job._id}`} className="btn btn-ghost btn-sm">Details</Link>
                      <Link to={`/jobs/${job._id}`} className="btn btn-primary btn-sm">Apply Now</Link>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
