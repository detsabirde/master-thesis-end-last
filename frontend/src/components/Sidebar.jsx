import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const candidateLinks = [
  { to: '/dashboard',    icon: 'dashboard',    label: 'Dashboard' },
  { to: '/jobs',         icon: 'search',       label: 'Browse Jobs' },
  { to: '/saved-jobs',   icon: 'bookmark',     label: 'Saved Jobs' },
  { to: '/applications', icon: 'description',  label: 'My Applications' },
  { to: '/upload-cv',    icon: 'upload_file',  label: 'My CVs' },
  { to: '/cv-builder',   icon: 'edit_document',label: 'CV Builder' },
  { to: '/cv-analysis',  icon: 'analytics',    label: 'CV Analysis' },
  { to: '/courses',      icon: 'school',       label: 'Courses' },
]

const recruiterLinks = [
  { to: '/recruiter-dashboard', icon: 'dashboard',    label: 'Dashboard' },
  { to: '/my-jobs',             icon: 'work',         label: 'My Jobs' },
  { to: '/post-job',            icon: 'add_circle',   label: 'Post a Job' },
]

const adminLinks = [
  { to: '/admin',         icon: 'admin_panel_settings', label: 'Overview' },
  { to: '/admin/users',   icon: 'group',                label: 'Users' },
  { to: '/admin/approve', icon: 'verified',             label: 'Approvals' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const links = user?.role === 'admin'
    ? adminLinks
    : user?.role === 'recruiter'
    ? recruiterLinks
    : candidateLinks

  const initials = user ? `${user.fname[0]}${user.lname[0]}`.toUpperCase() : '?'
  const avatarBg = user?.avatarColor || '#006397'

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <img src="/logo.svg" alt="Tawdify Logo" style={{ width: 28, height: 28 }} />
        <span className="sidebar-logo-text">Tawdify</span>
        {user?.role === 'admin' && (
          <span style={{ fontSize: 10, background: '#ba1a1a', color: 'white', padding: '2px 6px', borderRadius: 4, fontWeight: 700, marginLeft: 4 }}>ADMIN</span>
        )}
      </div>

      <span className="sidebar-section-label">
        {user?.role === 'admin' ? 'Admin Panel' : 'Navigation'}
      </span>

      <nav className="sidebar-nav">
        {links.map(({ to, icon, label }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <span className="material-symbols-outlined icon">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <NavLink to="/profile"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          style={{ marginBottom: 12 }}>
          <span className="material-symbols-outlined icon">manage_accounts</span>
          Profile & Settings
        </NavLink>

        <div className="sidebar-user">
          <div className="sidebar-avatar" style={{ background: avatarBg }}>{initials}</div>
          <div style={{ minWidth: 0 }}>
            <div className="sidebar-user-name">{user?.fname} {user?.lname}</div>
            <div className="sidebar-user-role">
              {user?.role === 'recruiter' && user?.company ? user.company : user?.role}
              {user?.role === 'recruiter' && !user?.isApproved && (
                <span style={{ color: '#f59e0b', marginLeft: 4, fontSize: 9 }}>⏳ Pending</span>
              )}
            </div>
          </div>
        </div>

        <button className="btn-logout" onClick={handleLogout}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>logout</span>
          Log out
        </button>
      </div>
    </aside>
  )
}
