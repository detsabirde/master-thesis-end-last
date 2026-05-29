import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Topnav from '../../components/Topnav'
import api from '../../api/axios'

export default function AdminOverview() {
  const [stats, setStats]   = useState(null)
  const [recent, setRecent] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([api.get('/admin/stats'), api.get('/admin/recent')])
      .then(([s, r]) => { setStats(s.data); setRecent(r.data) })
  }, [])

  const statCards = stats ? [
    { label: 'Total Candidates', value: stats.candidates, icon: 'person', cls: '' },
    { label: 'Total Recruiters', value: stats.recruiters, icon: 'domain', cls: '' },
    { label: 'Job Offers',       value: stats.jobs,        icon: 'work',   cls: '' },
    { label: 'Applications',     value: stats.applications,icon: 'description', cls: '' },
    { label: 'Pending Approval', value: stats.pendingRecruiters, icon: 'pending', cls: 'warning' },
  ] : []

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">
        <div className="page-header">
          <h1>Admin Overview</h1>
          <p>Platform statistics and recent activity</p>
        </div>

        {/* Stats */}
        <div className="card-grid" style={{ gridTemplateColumns: 'repeat(5,1fr)', marginBottom: 28 }}>
          {statCards.map(sc => (
            <div className={`admin-stat-card ${sc.cls}`} key={sc.label}>
              <span className="material-symbols-outlined" style={{ fontSize: 20, color: 'var(--accent)', marginBottom: 10, display: 'block' }}>{sc.icon}</span>
              <div className="stat-label">{sc.label}</div>
              <div className="stat-value">{sc.value ?? '…'}</div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="card-grid card-grid-3" style={{ marginBottom: 28 }}>
          {[
            { label: 'Manage Users',      icon: 'group',    path: '/admin/users',   bg: '#E3F2FD', ic: '#1565C0' },
            { label: 'Approve Companies', icon: 'verified', path: '/admin/approve', bg: '#E8F5E9', ic: '#2E7D32' },
          ].map(a => (
            <div key={a.label} className="quick-action-card" onClick={() => navigate(a.path)}>
              <div className="quick-action-icon" style={{ background: a.bg }}>
                <span className="material-symbols-outlined" style={{ color: a.ic }}>{a.icon}</span>
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-headline)', fontWeight: 700, color: 'var(--text-primary)' }}>{a.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Recent activity */}
        {recent && (
          <div className="card-grid card-grid-2">
            <div className="card">
              <div style={{ fontFamily:'var(--font-headline)',fontWeight:700,fontSize:15,color:'var(--text-primary)',marginBottom:16 }}>Recent Registrations</div>
              {recent.recentUsers.map(u => (
                <div key={u._id} className="flex-between" style={{ padding:'10px 0', borderBottom:'1px solid rgba(196,198,205,0.2)' }}>
                  <div className="flex-center gap-8">
                    <div style={{ width:32,height:32,borderRadius:'var(--radius-sm)',background:'var(--accent)',display:'grid',placeItems:'center',fontSize:11,fontWeight:700,color:'white' }}>
                      {u.fname[0]}{u.lname[0]}
                    </div>
                    <div>
                      <div style={{ fontWeight:600,fontSize:13,color:'var(--text-primary)' }}>{u.fname} {u.lname}</div>
                      <div style={{ fontSize:11,color:'var(--text-secondary)' }}>{u.email}</div>
                    </div>
                  </div>
                  <span className={`badge ${u.role==='recruiter'?'badge-reviewed':'badge-accepted'}`}>{u.role}</span>
                </div>
              ))}
            </div>

            <div className="card">
              <div style={{ fontFamily:'var(--font-headline)',fontWeight:700,fontSize:15,color:'var(--text-primary)',marginBottom:16 }}>Recent Applications</div>
              {recent.recentApps.map(a => (
                <div key={a._id} className="flex-between" style={{ padding:'10px 0', borderBottom:'1px solid rgba(196,198,205,0.2)' }}>
                  <div>
                    <div style={{ fontWeight:600,fontSize:13,color:'var(--text-primary)' }}>{a.candidate?.fname} {a.candidate?.lname}</div>
                    <div style={{ fontSize:11,color:'var(--text-secondary)' }}>→ {a.job?.title}</div>
                  </div>
                  <span className={`badge badge-${a.status}`}>{a.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
