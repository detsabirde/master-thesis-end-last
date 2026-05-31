import { useEffect, useState, useMemo } from 'react'
import Topnav from '../../components/Topnav'
import JobMap from '../../components/JobMap'
import api from '../../api/axios'
import { Link } from 'react-router-dom'

const resolveUrl = (src) => {
  if (!src) return null
  if (src.startsWith('http')) return src
  return `http://localhost:8080${src}`
}

const WILAYAS = [
  'Adrar','Chlef','Laghouat','Oum El Bouaghi','Batna','Béjaïa','Biskra','Béchar',
  'Blida','Bouira','Tamanrasset','Tébessa','Tlemcen','Tiaret','Tizi Ouzou','Alger',
  'Djelfa','Jijel','Sétif','Saïda','Skikda','Sidi Bel Abbès','Annaba','Guelma',
  'Constantine','Médéa','Mostaganem','M\'Sila','Mascara','Ouargla','Oran','El Bayadh',
  'Illizi','Bordj Bou Arreridj','Boumerdès','El Tarf','Tindouf','Tissemsilt',
  'El Oued','Khenchela','Souk Ahras','Tipaza','Mila','Aïn Defla','Naâma',
  'Aïn Témouchent','Ghardaïa','Relizane','Timimoun','Bordj Badji Mokhtar',
  'Ouled Djellal','Béni Abbès','In Salah','In Guezzam','Touggourt','Djanet',
  'El M\'Ghair','El Meniaa',
]

const SECTORS = [
  'Technology','Finance','Healthcare','Education','Construction','Retail',
  'Manufacturing','Logistics','Energy','Telecommunications','Media','Agriculture',
  'Tourism','Real Estate','Legal','Consulting',
]

const CONTRACT_TYPES = ['CDI','CDD','Freelance','Internship','Part-time']

const CONTRACT_COLORS = {
  CDI:'#10b981', CDD:'#f59e0b', Freelance:'#8b5cf6',
  Internship:'#3b82f6', 'Part-time':'#ec4899',
}

export default function JobMapPage() {
  const [jobs, setJobs]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [selected, setSelected] = useState(null)
  const [flyTo, setFlyTo]       = useState(null)
  const [search, setSearch]     = useState('')
  const [filters, setFilters]   = useState({ wilaya: '', sector: '', contractType: '' })

  useEffect(() => {
    api.get('/jobs/map')
      .then(r => setJobs(r.data))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    return jobs.filter(j => {
      const q = search.toLowerCase()
      const matchQ = !q ||
        j.title.toLowerCase().includes(q) ||
        (j.createdBy?.company || '').toLowerCase().includes(q) ||
        (j.sector || '').toLowerCase().includes(q)
      const matchW = !filters.wilaya       || j.location?.wilaya === filters.wilaya
      const matchS = !filters.sector       || j.sector === filters.sector
      const matchC = !filters.contractType || j.contractType === filters.contractType
      return matchQ && matchW && matchS && matchC
    })
  }, [jobs, search, filters])

  const handleMarkerClick = (job) => {
    setSelected(job)
    const el = document.getElementById(`job-card-${job._id}`)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  const handleJobCardClick = (job) => {
    setSelected(job)
    if (job.coordinates?.lat && job.coordinates?.lng) {
      setFlyTo([job.coordinates.lat, job.coordinates.lng])
    }
  }

  const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: val === f[key] ? '' : val }))
  const clearFilters = () => { setFilters({ wilaya: '', sector: '', contractType: '' }); setSearch('') }
  const hasFilters = search || filters.wilaya || filters.sector || filters.contractType

  return (
    <div className="app-layout">
      <Topnav />
      <main style={{ paddingTop: 'var(--topnav-h)', height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* ── Filter bar ────────────────────────────────── */}
        <div className="map-filter-bar">
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <span className="material-symbols-outlined" style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', fontSize:17, color:'var(--text-muted)', pointerEvents:'none' }}>search</span>
            <input
              className="form-input"
              placeholder="Search jobs, companies, skills…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: 38 }}
            />
          </div>
          <select className="form-select" style={{ minWidth: 150 }}
            value={filters.wilaya} onChange={e => setFilter('wilaya', e.target.value)}>
            <option value="">All Wilayas</option>
            {WILAYAS.map(w => <option key={w}>{w}</option>)}
          </select>
          <select className="form-select" style={{ minWidth: 140 }}
            value={filters.sector} onChange={e => setFilter('sector', e.target.value)}>
            <option value="">All Sectors</option>
            {SECTORS.map(s => <option key={s}>{s}</option>)}
          </select>
          <select className="form-select" style={{ minWidth: 130 }}
            value={filters.contractType} onChange={e => setFilter('contractType', e.target.value)}>
            <option value="">All Contracts</option>
            {CONTRACT_TYPES.map(c => <option key={c}>{c}</option>)}
          </select>
          {hasFilters && (
            <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
              <span className="material-symbols-outlined" style={{ fontSize: 15 }}>close</span>
              Clear
            </button>
          )}
          <div className="map-filter-count">
            <span className="material-symbols-outlined" style={{ fontSize: 15 }}>work</span>
            {filtered.length} jobs
          </div>
        </div>

        {/* ── Two-panel layout ─────────────────────────── */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '380px 1fr', overflow: 'hidden' }}>

          {/* Left: job list */}
          <div className="map-job-list">
            {loading ? (
              <div className="map-list-empty">
                <div className="spinner" style={{ width: 28, height: 28 }} />
              </div>
            ) : filtered.length === 0 ? (
              <div className="map-list-empty">
                <span className="material-symbols-outlined" style={{ fontSize: 40, color: 'var(--text-muted)' }}>location_off</span>
                <p style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', marginTop: 8 }}>
                  No jobs match your filters
                </p>
              </div>
            ) : (
              filtered.map(job => {
                const isSelected = selected?._id === job._id
                const contractColor = CONTRACT_COLORS[job.contractType] || '#7c3aed'

                return (
                  <div
                    key={job._id}
                    id={`job-card-${job._id}`}
                    className={`map-job-card${isSelected ? ' map-job-card--selected' : ''}`}
                    onClick={() => handleJobCardClick(job)}
                    role="button"
                    tabIndex={0}
                  >
                    {/* Company avatar */}
                    <div className="map-job-card-avatar" style={{ position: 'relative', background: job.createdBy?.avatarColor || '#7c3aed' }}>
                      <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: 14 }}>
                        {(job.createdBy?.company || 'Co').slice(0, 2).toUpperCase()}
                      </span>
                      {job.createdBy?.companyLogo && (
                        <img src={resolveUrl(job.createdBy.companyLogo)} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => e.target.style.display = 'none'} />
                      )}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="map-job-card-title">{job.title}</div>
                      <div className="map-job-card-company">{job.createdBy?.company || ''}</div>
                      <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                        <span className="map-job-chip" style={{ color: contractColor, background: contractColor + '18', borderColor: contractColor + '40' }}>
                          {job.contractType}
                        </span>
                        {job.location?.wilaya && (
                          <span className="map-job-chip">
                            <span className="material-symbols-outlined" style={{ fontSize: 11 }}>location_on</span>
                            {job.location.wilaya}
                          </span>
                        )}
                      </div>
                    </div>

                    <Link
                      to={`/jobs/${job._id}`}
                      className="btn btn-secondary btn-sm"
                      onClick={e => e.stopPropagation()}
                      style={{ flexShrink: 0 }}
                    >
                      View
                    </Link>
                  </div>
                )
              })
            )}
          </div>

          {/* Right: map */}
          <div style={{ position: 'relative' }}>
            {!loading && (
              <JobMap
                jobs={filtered}
                flyTo={flyTo}
                onMarkerClick={handleMarkerClick}
                height="100%"
              />
            )}
            {loading && (
              <div style={{ display:'grid', placeItems:'center', height:'100%', background:'var(--bg-base)' }}>
                <div className="spinner" style={{ width: 40, height: 40 }} />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
