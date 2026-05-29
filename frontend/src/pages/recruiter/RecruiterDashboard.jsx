import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Topnav from '../../components/Topnav'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

export default function RecruiterDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats]   = useState({ jobs:0, applications:0, pending:0, accepted:0 })
  const [jobs, setJobs]     = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.get('/jobs')])
      .then(async ([j]) => {
        setJobs(j.data.slice(0,5))
        // Aggregate application stats across all jobs
        let totalApps=0, totalPending=0, totalAccepted=0
        try {
          for (const job of j.data) {
            const a = await api.get(`/applications/job/${job._id}`)
            totalApps     += a.data.length
            totalPending  += a.data.filter(x => x.status==='pending').length
            totalAccepted += a.data.filter(x => x.status==='accepted').length
          }
        } catch {}
        setStats({ jobs:j.data.length, applications:totalApps, pending:totalPending, accepted:totalAccepted })
      })
      .finally(() => setLoading(false))
  }, [])

  const quickActions = [
    { label:'Post a New Job', icon:'add_circle', path:'/post-job', bg:'rgba(124,58,237,0.18)', ic:'#c4b5fd' },
    { label:'View My Jobs',   icon:'work',       path:'/my-jobs',  bg:'rgba(16,185,129,0.15)', ic:'#6ee7b7' },
  ]

  const isApproved = user?.isApproved

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">

        {/* Approval warning */}
        {!isApproved && (
          <div className="alert alert-error" style={{marginBottom:24,display:'flex',alignItems:'center',gap:10}}>
            <span className="material-symbols-outlined">warning</span>
            <span>Your account is <strong>pending admin approval</strong>. You can set up your profile, but posting jobs will be enabled once an admin approves your company.</span>
          </div>
        )}

        {/* Welcome */}
        <div className="feature-hero" style={{marginBottom:28}}>
          <div style={{fontSize:13,color:'rgba(255,255,255,0.7)',marginBottom:4}}>Recruiter Dashboard</div>
          <h1 style={{fontSize:26,fontWeight:800,color:'white',letterSpacing:'-0.03em',marginBottom:8}}>
            Welcome, {user?.fname} 👋
          </h1>
          <p style={{color:'rgba(255,255,255,0.75)',fontSize:14}}>
            {user?.company ? `${user.company} · ` : ''}{stats.jobs} jobs posted · {stats.applications} total applications
          </p>
        </div>

        {/* Stats */}
        <div className="card-grid" style={{gridTemplateColumns:'repeat(4,1fr)',marginBottom:28}}>
          {[
            { label:'Jobs Posted',      value:stats.jobs,         icon:'work' },
            { label:'Total Applications',value:stats.applications, icon:'description' },
            { label:'Pending Review',   value:stats.pending,      icon:'hourglass_top' },
            { label:'Candidates Accepted',value:stats.accepted,   icon:'check_circle' },
          ].map(s => (
            <div className="stat-card" key={s.label}>
              <span className="material-symbols-outlined" style={{fontSize:20,color:'var(--accent)',marginBottom:8,display:'block'}}>{s.icon}</span>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{loading ? '…' : s.value}</div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="label-upper" style={{marginBottom:14}}>Quick Actions</div>
        <div className="card-grid card-grid-2" style={{marginBottom:28}}>
          {quickActions.map(a => (
            <div key={a.label} className="quick-action-card" onClick={() => navigate(a.path)}>
              <div className="quick-action-icon" style={{background:a.bg}}>
                <span className="material-symbols-outlined" style={{color:a.ic,fontSize:22}}>{a.icon}</span>
              </div>
              <div>
                <div style={{fontFamily:'var(--font-headline)',fontWeight:700,color:'var(--text-primary)',fontSize:14}}>{a.label}</div>
              </div>
              <span className="material-symbols-outlined" style={{marginLeft:'auto',color:'var(--text-muted)'}}>chevron_right</span>
            </div>
          ))}
        </div>

        {/* Recent job postings */}
        {jobs.length > 0 && (
          <>
            <div className="flex-between" style={{marginBottom:14}}>
              <div className="label-upper">Recent Job Postings</div>
              <button className="btn btn-ghost btn-sm" onClick={()=>navigate('/my-jobs')}>View all →</button>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:10}}>
              {jobs.map(job => (
                <div key={job._id} className="card" style={{display:'flex',alignItems:'center',gap:16,padding:'14px 20px'}}>
                  <div style={{flex:1}}>
                    <div style={{fontFamily:'var(--font-headline)',fontWeight:700,color:'var(--text-primary)',fontSize:14}}>{job.title}</div>
                    <div style={{fontSize:12,color:'var(--text-secondary)',marginTop:2}}>{new Date(job.createdAt).toLocaleDateString()}</div>
                  </div>
                  {job.requiredSkills?.slice(0,3).map(s => <span key={s} className="skill-tag" style={{fontSize:10}}>{s}</span>)}
                  <button className="btn btn-ghost btn-sm" onClick={()=>navigate(`/applicants/${job._id}`)}>
                    <span className="material-symbols-outlined" style={{fontSize:14}}>group</span>
                    Applicants
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
