import { useState, useRef, useEffect } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import NavDropdown from './NavDropdown'

/* ── Link definitions ──────────────────────────────────── */

const candidateTopLinks = [
  { to: '/dashboard',    icon: 'dashboard',     label: 'Dashboard' },
  { to: '/jobs',         icon: 'search',        label: 'Jobs' },
  { to: '/applications', icon: 'description',   label: 'Applications' },
]

const candidateCvGroup = {
  to: '/upload-cv',
  icon: 'folder_open',
  label: 'My CVs',
  children: [
    { to: '/upload-cv',   icon: 'upload_file',   label: 'Upload CV',   desc: 'Manage your uploaded CVs' },
    { to: '/cv-builder',  icon: 'edit_document', label: 'CV Builder',  desc: 'Build a beautiful CV' },
    { to: '/cv-analysis', icon: 'analytics',     label: 'CV Analysis', desc: 'AI-powered CV feedback' },
  ],
}

const candidateMoreGroup = {
  to: '/saved-jobs',
  icon: 'apps',
  label: 'More',
  children: [
    { to: '/saved-jobs', icon: 'bookmark', label: 'Saved Jobs',       desc: 'Jobs you bookmarked' },
    { to: '/courses',    icon: 'school',   label: 'Courses',          desc: 'AI-recommended learning' },
    { to: '/jobs/map',   icon: 'map',      label: 'Job Map',          desc: 'Browse jobs on a map' },
  ],
}

const recruiterLinks = [
  { to: '/recruiter-dashboard', icon: 'dashboard',  label: 'Dashboard' },
  { to: '/my-jobs',             icon: 'work',       label: 'My Jobs' },
  { to: '/post-job',            icon: 'add_circle', label: 'Post Job' },
]

const adminLinks = [
  { to: '/admin',         icon: 'admin_panel_settings', label: 'Overview' },
  { to: '/admin/users',   icon: 'group',                label: 'Users' },
  { to: '/admin/approve', icon: 'verified',             label: 'Approvals' },
  { to: '/admin/courses', icon: 'school',               label: 'Courses' },
]

const cvGroupPaths = ['/upload-cv', '/cv-builder', '/cv-analysis']
const moreGroupPaths = ['/saved-jobs', '/courses', '/jobs/map']

/* ── Component ──────────────────────────────────────────── */

export default function Topnav() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const dropRef = useRef(null)

  const avatarBg  = user?.avatarColor || '#7c3aed'
  const initials  = user ? `${user.fname?.[0] || ''}${user.lname?.[0] || ''}`.toUpperCase() : '?'
  const avatarSrc = user?.avatarImage
    ? (user.avatarImage.startsWith('http') ? user.avatarImage : `http://localhost:8080${user.avatarImage}`)
    : null

  const handleLogout = () => { logout(); navigate('/'); setMenuOpen(false) }

  /* Close dropdown on outside click */
  useEffect(() => {
    const h = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setMenuOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  /* Scrolled class */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* Close mobile drawer on route change */
  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  const isCvActive   = cvGroupPaths.some(p => location.pathname.startsWith(p))
  const isMoreActive = moreGroupPaths.some(p => location.pathname.startsWith(p))

  /* Build flat mobile list for the drawer */
  const mobileLinks = user?.role === 'admin'
    ? adminLinks
    : user?.role === 'recruiter'
    ? recruiterLinks
    : [
        ...candidateTopLinks,
        ...candidateCvGroup.children,
        ...candidateMoreGroup.children,
      ]

  return (
    <>
      <header className={`topnav${scrolled ? ' topnav--scrolled' : ''}`}>
        <div className="topnav-inner">

          {/* Logo */}
          <NavLink to="/" className="topnav-logo" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <img src="/logo.svg" alt="Tawdify Logo" style={{ width: 28, height: 28 }} />
            <span className="topnav-logo-text">Tawdify</span>
            {user?.role === 'admin' && <span className="topnav-admin-badge">ADMIN</span>}
          </NavLink>

          {/* Desktop nav */}
          <nav className="topnav-links">
            {user?.role === 'candidate' ? (
              <>
                {candidateTopLinks.map(({ to, icon, label }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) => `topnav-link${isActive ? ' topnav-link--active' : ''}`}
                  >
                    <span className="material-symbols-outlined topnav-link-icon">{icon}</span>
                    <span>{label}</span>
                  </NavLink>
                ))}
                <NavDropdown
                  {...candidateCvGroup}
                  isActive={isCvActive}
                />
                <NavDropdown
                  {...candidateMoreGroup}
                  isActive={isMoreActive}
                />
              </>
            ) : user?.role === 'recruiter' ? (
              recruiterLinks.map(({ to, icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) => `topnav-link${isActive ? ' topnav-link--active' : ''}`}
                >
                  <span className="material-symbols-outlined topnav-link-icon">{icon}</span>
                  <span>{label}</span>
                </NavLink>
              ))
            ) : (
              adminLinks.map(({ to, icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/admin'}
                  className={({ isActive }) => `topnav-link${isActive ? ' topnav-link--active' : ''}`}
                >
                  <span className="material-symbols-outlined topnav-link-icon">{icon}</span>
                  <span>{label}</span>
                </NavLink>
              ))
            )}
          </nav>

          {/* Avatar / user dropdown */}
          <div className="topnav-right" ref={dropRef}>
            <button
              className="topnav-avatar-btn"
              onClick={() => setMenuOpen(o => !o)}
              aria-expanded={menuOpen}
            >
              <div className="topnav-avatar" style={{ background: avatarSrc ? 'transparent' : avatarBg }}>
                {avatarSrc
                  ? <img src={avatarSrc} alt="" style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', display:'block' }} />
                  : initials
                }
              </div>
              <div className="topnav-avatar-info">
                <span className="topnav-avatar-name">{user?.fname} {user?.lname}</span>
                <span className="topnav-avatar-role">
                  {user?.role === 'recruiter' && user?.company ? user.company : user?.role}
                  {user?.role === 'recruiter' && !user?.isApproved && (
                    <span style={{ color: 'var(--warning)', marginLeft: 4 }}>⏳</span>
                  )}
                </span>
              </div>
              <span className={`material-symbols-outlined topnav-chevron${menuOpen ? ' topnav-chevron--open' : ''}`}>
                expand_more
              </span>
            </button>

            <div className={`topnav-dropdown${menuOpen ? ' topnav-dropdown--open' : ''}`}>
              <div className="topnav-dropdown-header">
                <div className="topnav-avatar topnav-avatar--lg" style={{ background: avatarSrc ? 'transparent' : avatarBg }}>
                  {avatarSrc
                    ? <img src={avatarSrc} alt="" style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', display:'block' }} />
                    : initials
                  }
                </div>
                <div>
                  <div className="topnav-dd-name">{user?.fname} {user?.lname}</div>
                  <div className="topnav-dd-email">{user?.email}</div>
                </div>
              </div>
              <div className="topnav-dropdown-divider" />
              <NavLink to="/profile" className="topnav-dd-item" onClick={() => setMenuOpen(false)}>
                <span className="material-symbols-outlined">manage_accounts</span>
                Profile &amp; Settings
              </NavLink>
              <div className="topnav-dropdown-divider" />
              <button className="topnav-dd-item topnav-dd-item--danger" onClick={handleLogout}>
                <span className="material-symbols-outlined">logout</span>
                Log out
              </button>
            </div>
          </div>

          {/* Hamburger */}
          <button
            className="topnav-hamburger"
            onClick={() => setMobileOpen(o => !o)}
            aria-label="Toggle menu"
          >
            <span className={`hamburger-line${mobileOpen ? ' open' : ''}`} />
            <span className={`hamburger-line${mobileOpen ? ' open' : ''}`} />
            <span className={`hamburger-line${mobileOpen ? ' open' : ''}`} />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      <div className={`mobile-drawer${mobileOpen ? ' mobile-drawer--open' : ''}`}>
        <div className="mobile-drawer-header" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <img src="/logo.svg" alt="Tawdify Logo" style={{ width: 28, height: 28 }} />
          <span className="topnav-logo-text">Tawdify</span>
        </div>
        <nav className="mobile-drawer-nav">
          {mobileLinks.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `mobile-drawer-link${isActive ? ' active' : ''}`}
            >
              <span className="material-symbols-outlined">{icon}</span>
              {label}
            </NavLink>
          ))}
          <div style={{ borderTop: '1px solid var(--glass-border)', marginTop: 12, paddingTop: 12 }}>
            <NavLink to="/profile" className="mobile-drawer-link" onClick={() => setMobileOpen(false)}>
              <span className="material-symbols-outlined">manage_accounts</span>
              Profile &amp; Settings
            </NavLink>
            <button className="mobile-drawer-link mobile-drawer-link--danger" onClick={handleLogout}>
              <span className="material-symbols-outlined">logout</span>
              Log out
            </button>
          </div>
        </nav>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer-overlay" onClick={() => setMobileOpen(false)} />
      )}
    </>
  )
}
