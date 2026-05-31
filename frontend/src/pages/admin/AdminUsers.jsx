import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Topnav from '../../components/Topnav'
import CandidateProfileModal from '../../components/CandidateProfileModal'
import api from '../../api/axios'

export default function AdminUsers() {
  const navigate = useNavigate()
  const [users, setUsers]     = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState('')
  const [roleFilter, setRole] = useState('all')
  const [msg, setMsg]         = useState({ type:'', text:'' })
  const [profileModal, setProfileModal] = useState(null)

  const viewProfile = (u) => {
    if (u.role === 'candidate') setProfileModal(u)
    else if (u.role === 'recruiter') navigate(`/company/${u._id}`)
  }

  const fetch = () => {
    setLoading(true)
    api.get(`/admin/users?role=${roleFilter}&search=${search}`)
      .then(r => setUsers(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetch() }, [roleFilter])

  const flash = (type, text) => { setMsg({type,text}); setTimeout(()=>setMsg({type:'',text:''}),3500) }

  const deleteUser = async (id) => {
    if (!confirm('Delete this user permanently?')) return
    await api.delete(`/admin/users/${id}`)
    setUsers(users.filter(u => u._id !== id))
    flash('success', 'User deleted.')
  }

  const filtered = users.filter(u =>
    `${u.fname} ${u.lname} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">
        <div className="page-header"><h1>Manage Users</h1><p>View and manage all platform users</p></div>

        {msg.text && <div className={`alert alert-${msg.type}`} style={{marginBottom:20}}>{msg.text}</div>}

        <div className="flex-between" style={{ marginBottom: 20, gap: 12, flexWrap: 'wrap' }}>
          <div style={{ position:'relative' }}>
            <span className="material-symbols-outlined" style={{ position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',fontSize:16,color:'var(--text-muted)' }}>search</span>
            <input className="form-input" placeholder="Search name or email…" value={search}
              onChange={e => setSearch(e.target.value)} style={{ paddingLeft:34, width:260 }} />
          </div>
          <div className="flex gap-8">
            {['all','candidate','recruiter','admin'].map(r => (
              <button key={r} className={`btn btn-sm ${roleFilter===r?'btn-primary':'btn-ghost'}`} onClick={() => setRole(r)}>
                {r.charAt(0).toUpperCase()+r.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="admin-table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th><th>Role</th><th>Company</th><th>Joined</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" style={{ textAlign:'center', padding:40 }}><div className="spinner" style={{width:24,height:24,margin:'0 auto'}}/></td></tr>
              ) : filtered.map(u => (
                <tr key={u._id}>
                  <td>
                    <div className="flex-center gap-8">
                      <div style={{ width:34,height:34,borderRadius:'var(--radius-sm)',background:u.avatarColor||'#006397',display:'grid',placeItems:'center',fontSize:11,fontWeight:700,color:'white' }}>
                        {u.fname[0]}{u.lname[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight:600,fontSize:13 }}>{u.fname} {u.lname}</div>
                        <div style={{ fontSize:11,color:'var(--text-secondary)' }}>{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className={`badge ${u.role==='recruiter'?'badge-reviewed':u.role==='admin'?'badge-accepted':'badge-default'}`}>{u.role}</span></td>
                  <td style={{ fontSize:13,color:'var(--text-secondary)' }}>{u.company||''}</td>
                  <td style={{ fontSize:12,color:'var(--text-muted)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    {u.role==='recruiter' && (
                      <span className={`badge ${u.isApproved?'badge-accepted':'badge-pending'}`}>
                        {u.isApproved?'Approved':'Pending'}
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="flex gap-8">
                      {u.role !== 'admin' && (
                        <button className="btn btn-ghost btn-sm" onClick={() => viewProfile(u)}>
                          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>visibility</span>
                          Profile
                        </button>
                      )}
                      <button className="btn btn-danger btn-sm" onClick={() => deleteUser(u._id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {profileModal && <CandidateProfileModal candidate={profileModal} onClose={() => setProfileModal(null)} />}
    </div>
  )
}

