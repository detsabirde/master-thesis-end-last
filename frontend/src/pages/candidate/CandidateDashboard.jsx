import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Topnav from '../../components/Topnav'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

export default function CandidateDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({ applications: 0, savedJobs: 0, cvs: 0 })
  const [recent, setRecent] = useState([])

  useEffect(() => {
    Promise.all([
      api.get('/applications/mine'),
      api.get('/saved-jobs'),
      api.get('/cv/mycvs'),
    ]).then(([apps, saved, cvs]) => {
      setStats({ applications: apps.data.length, savedJobs: saved.data.length, cvs: cvs.data.length })
      setRecent(apps.data.slice(0, 4))
    })
  }, [])

  const quickActions = [
    { label: 'Browse Jobs',       icon: 'search',        path: '/jobs',        bg: 'rgba(124,58,237,0.18)',  ic: '#c4b5fd' },
    { label: 'Build My CV',       icon: 'edit_document', path: '/cv-builder',  bg: 'rgba(16,185,129,0.15)', ic: '#6ee7b7' },
    { label: 'Analyse My CV',     icon: 'analytics',     path: '/cv-analysis', bg: 'rgba(236,72,153,0.15)', ic: '#f9a8d4' },
    { label: 'Suggested Courses', icon: 'school',        path: '/courses',     bg: 'rgba(245,158,11,0.15)', ic: '#fcd34d' },
    { label: 'Saved Jobs',        icon: 'bookmark',      path: '/saved-jobs',  bg: 'rgba(239,68,68,0.15)',  ic: '#fca5a5' },
    { label: 'Upload CV',         icon: 'upload_file',   path: '/upload-cv',   bg: 'rgba(14,165,233,0.15)', ic: '#7dd3fc' },
  ]

  const statusBadge = (s) => {
    const m = { pending:'badge-pending', reviewed:'badge-reviewed', accepted:'badge-accepted', rejected:'badge-rejected' }
    return m[s] || 'badge-default'
  }

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">
        {/* Welcome hero */}
        <div className="feature-hero" style={{ marginBottom:28 }}>
          <div style={{ fontSize:13,color:'rgba(255,255,255,0.7)',marginBottom:4 }}>Welcome back</div>
          <h1 style={{ fontSize:28,fontWeight:800,color:'white',letterSpacing:'-0.03em',marginBottom:8 }}>
            {user?.fname} {user?.lname} 👋
          </h1>
          <p style={{ color:'rgba(255,255,255,0.75)',fontSize:14 }}>
            {stats.applications} applications · {stats.savedJobs} saved jobs · {stats.cvs} CVs uploaded
          </p>
        </div>

        {/* Stats row */}
        <div className="card-grid card-grid-3" style={{ marginBottom:28 }}>
          {[
            { label:'Applications Sent', value:stats.applications, icon:'description' },
            { label:'Saved Jobs',         value:stats.savedJobs,    icon:'bookmark' },
            { label:'CVs Uploaded',       value:stats.cvs,          icon:'upload_file' },
          ].map(s => (
            <div className="stat-card" key={s.label}>
              <span className="material-symbols-outlined" style={{ fontSize:20,color:'var(--accent)',marginBottom:8,display:'block' }}>{s.icon}</span>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="label-upper" style={{ marginBottom:14 }}>Quick Actions</div>
        <div className="card-grid card-grid-3" style={{ marginBottom:28 }}>
          {quickActions.map(a => (
            <div key={a.label} className="quick-action-card" onClick={() => navigate(a.path)}>
              <div className="quick-action-icon" style={{ background:a.bg }}>
                <span className="material-symbols-outlined" style={{ color:a.ic, fontSize:22 }}>{a.icon}</span>
              </div>
              <div style={{ fontFamily:'var(--font-headline)',fontWeight:700,color:'var(--text-primary)',fontSize:14 }}>{a.label}</div>
            </div>
          ))}
        </div>

        {/* Recent applications */}
        {recent.length > 0 && (
          <>
            <div className="flex-between" style={{ marginBottom:14 }}>
              <div className="label-upper">Recent Applications</div>
              <button className="btn btn-ghost btn-sm" onClick={()=>navigate('/applications')}>View all →</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Job</th><th>Applied</th><th>Status</th></tr></thead>
                <tbody>
                  {recent.map(a => (
                    <tr key={a._id}>
                      <td style={{ fontWeight:600,color:'var(--text-primary)' }}>{a.job?.title||'—'}</td>
                      <td style={{ fontSize:12,color:'var(--text-muted)' }}>{new Date(a.createdAt).toLocaleDateString()}</td>
                      <td><span className={`badge ${statusBadge(a.status)}`}>{a.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
