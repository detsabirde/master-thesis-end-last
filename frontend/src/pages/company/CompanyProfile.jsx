import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import Topnav from '../../components/Topnav'
import api from '../../api/axios'

const CONTRACT_COLORS = {
  CDI:'#10b981', CDD:'#f59e0b', Freelance:'#8b5cf6',
  Internship:'#3b82f6', 'Part-time':'#ec4899',
}

const SIZE_ICONS = {
  '1-10':'person', '11-50':'group', '51-200':'groups',
  '201-500':'corporate_fare', '500+':'domain',
}

export default function CompanyProfile() {
  const { userId }    = useParams()
  const navigate      = useNavigate()
  const [company, setCompany] = useState(null)
  const [jobs, setJobs]       = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab]         = useState('about') // 'about' | 'jobs'

  useEffect(() => {
    Promise.all([
      api.get(`/auth/company/${userId}`),
      api.get('/jobs'),
    ])
      .then(([c, j]) => {
        setCompany(c.data)
        // Filter approved jobs by this company
        setJobs(j.data.filter(job => job.createdBy?._id === userId || job.createdBy === userId))
      })
      .catch(() => navigate('/jobs'))
      .finally(() => setLoading(false))
  }, [userId, navigate])

  if (loading) return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content" style={{ display:'grid', placeItems:'center', minHeight:'60vh' }}>
        <div className="spinner" style={{ width:36, height:36 }} />
      </main>
    </div>
  )

  if (!company) return null

  const initials = ((company.company || '') || `${company.fname} ${company.lname}`).slice(0, 2).toUpperCase()

  return (
    <div className="app-layout">
      <Topnav />
      <main style={{ paddingTop: 'var(--topnav-h)' }}>

        {/* ── Banner ─────────────────────────────────────── */}
        <div className="company-banner">
          {company.companyBanner
            ? <img src={company.companyBanner} alt="" className="company-banner-img" />
            : <div className="company-banner-default" />
          }

          {/* Overlapping logo avatar */}
          <div className="company-logo-avatar">
            {company.companyLogo
              ? <img src={company.companyLogo} alt={company.company} />
              : <span style={{ background: `linear-gradient(135deg, ${company.avatarColor || '#7c3aed'}, #ec4899)` }}>
                  {initials}
                </span>
            }
          </div>
        </div>

        {/* ── Header info ────────────────────────────────── */}
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 48px' }}>
          <div style={{ paddingTop: 72, marginBottom: 32 }}>
            <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', flexWrap:'wrap', gap:16 }}>
              <div>
                <h1 style={{ fontFamily:'var(--font-headline)', fontSize:30, fontWeight:800, letterSpacing:'-0.03em', marginBottom:6 }}>
                  {company.company || `${company.fname} ${company.lname}`}
                </h1>
                {company.companySector && (
                  <div style={{ fontSize:14, color:'var(--text-secondary)' }}>{company.companySector}</div>
                )}
              </div>
              {company.companyWebsite && (
                <a href={company.companyWebsite} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                  <span className="material-symbols-outlined" style={{ fontSize:15 }}>language</span>
                  {company.companyWebsite.replace(/^https?:\/\//, '')}
                </a>
              )}
            </div>
          </div>

          {/* ── Quick-glance metadata grid ─────────────── */}
          <div className="company-meta-grid">
            {[
              { icon:'category',     label:'Sector',    value: company.companySector  || '—' },
              { icon:'group',        label:'Team Size',  value: company.companySize ? `${company.companySize} employees` : '—' },
              { icon:'location_on',  label:'Wilaya',     value: company.companyWilaya  || '—' },
              { icon:'work',         label:'Open Jobs',  value: `${jobs.length} position${jobs.length !== 1 ? 's' : ''}` },
            ].map(({ icon, label, value }) => (
              <div key={label} className="company-meta-card">
                <div className="company-meta-icon">
                  <span className="material-symbols-outlined">{icon}</span>
                </div>
                <div>
                  <div className="company-meta-label">{label}</div>
                  <div className="company-meta-value">{value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Tabs ──────────────────────────────────────── */}
          <div className="company-tabs">
            <button
              className={`company-tab${tab === 'about' ? ' company-tab--active' : ''}`}
              onClick={() => setTab('about')}
            >
              <span className="material-symbols-outlined" style={{ fontSize:17 }}>info</span>
              À propos de l'entreprise
            </button>
            <button
              className={`company-tab${tab === 'jobs' ? ' company-tab--active' : ''}`}
              onClick={() => setTab('jobs')}
            >
              <span className="material-symbols-outlined" style={{ fontSize:17 }}>work</span>
              Offres d'emploi
              {jobs.length > 0 && (
                <span className="company-tab-badge">{jobs.length}</span>
              )}
            </button>
          </div>

          {/* ── Tab content ───────────────────────────────── */}
          <div style={{ paddingBottom: 80 }}>

            {/* About tab */}
            {tab === 'about' && (
              <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:28, alignItems:'start' }}>
                <div className="card">
                  <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--text-muted)', marginBottom:16 }}>
                    About the Company
                  </div>
                  {company.companyAbout ? (
                    <p style={{ fontSize:14, color:'var(--text-secondary)', lineHeight:1.85, whiteSpace:'pre-wrap' }}>
                      {company.companyAbout}
                    </p>
                  ) : (
                    <p style={{ fontSize:14, color:'var(--text-muted)', fontStyle:'italic' }}>
                      No company description provided yet.
                    </p>
                  )}
                </div>

                <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                  <div className="card">
                    <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--text-muted)', marginBottom:14 }}>
                      Company Details
                    </div>
                    {[
                      { icon: SIZE_ICONS[company.companySize] || 'group', label: 'Size', value: company.companySize ? `${company.companySize} employees` : null },
                      { icon:'category',  label:'Sector',   value: company.companySector },
                      { icon:'location_on',label:'Location', value: company.companyWilaya },
                      { icon:'language',  label:'Website',  value: company.companyWebsite, link: true },
                    ].filter(r => r.value).map(({ icon, label, value, link }) => (
                      <div key={label} style={{ display:'flex', gap:10, alignItems:'center', padding:'8px 0', borderBottom:'1px solid var(--glass-border)' }}>
                        <span className="material-symbols-outlined" style={{ fontSize:17, color:'var(--accent-text)', flexShrink:0 }}>{icon}</span>
                        <div>
                          <div style={{ fontSize:11, color:'var(--text-muted)' }}>{label}</div>
                          {link
                            ? <a href={value} target="_blank" rel="noreferrer" style={{ fontSize:13, color:'var(--accent-text)' }}>{value}</a>
                            : <div style={{ fontSize:13, color:'var(--text-primary)', fontWeight:500 }}>{value}</div>
                          }
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Jobs tab */}
            {tab === 'jobs' && (
              <div>
                {jobs.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">💼</div>
                    <div className="empty-state-title">No open positions</div>
                    <div className="empty-state-sub">This company has no active job listings right now.</div>
                  </div>
                ) : (
                  <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                    {jobs.map(job => {
                      const contractColor = CONTRACT_COLORS[job.contractType] || '#7c3aed'
                      return (
                        <div key={job._id} className="card" style={{ display:'flex', alignItems:'center', gap:20, padding:'20px 24px' }}>
                          <div style={{ flex:1 }}>
                            <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, fontSize:16, marginBottom:6 }}>
                              {job.title}
                            </div>
                            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                              <span className="jd-meta-chip" style={{ color: contractColor, background: contractColor+'18', borderColor: contractColor+'40', fontSize:11 }}>
                                {job.contractType}
                              </span>
                              {job.location?.wilaya && (
                                <span className="jd-meta-chip" style={{ fontSize:11 }}>
                                  <span className="material-symbols-outlined" style={{ fontSize:11 }}>location_on</span>
                                  {job.location.wilaya}
                                </span>
                              )}
                              {job.experienceLevel && (
                                <span className="jd-meta-chip" style={{ fontSize:11 }}>
                                  {job.experienceLevel}
                                </span>
                              )}
                            </div>
                          </div>
                          <div style={{ fontSize:12, color:'var(--text-muted)' }}>
                            {new Date(job.createdAt).toLocaleDateString()}
                          </div>
                          <Link to={`/jobs/${job._id}`} className="btn btn-secondary btn-sm">
                            View Job
                          </Link>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  )
}
