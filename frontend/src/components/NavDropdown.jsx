import { useState, useRef } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

/**
 * NavDropdown — a hover-activated mega-dropdown for the top nav.
 * Props:
 *   label    {string}   — primary nav item text
 *   icon     {string}   — Material Symbols icon name
 *   to       {string}   — direct link (navigated on click if no children)
 *   children {Array}    — sub-link objects: { label, to, icon, desc }
 *   isActive {boolean}  — whether any child is the current route
 */
export default function NavDropdown({ label, icon, to, children = [], isActive }) {
  const [open, setOpen] = useState(false)
  const timerRef = useRef(null)
  const navigate = useNavigate()

  const show = () => {
    clearTimeout(timerRef.current)
    setOpen(true)
  }
  const hide = () => {
    timerRef.current = setTimeout(() => setOpen(false), 120)
  }

  if (!children.length) {
    return (
      <NavLink
        to={to}
        className={({ isActive: active }) => `topnav-link${active ? ' topnav-link--active' : ''}`}
      >
        <span className="material-symbols-outlined topnav-link-icon">{icon}</span>
        <span>{label}</span>
      </NavLink>
    )
  }

  return (
    <div
      className={`nav-group${open ? ' nav-group--open' : ''}${isActive ? ' nav-group--active' : ''}`}
      onMouseEnter={show}
      onMouseLeave={hide}
    >
      {/* Primary trigger */}
      <button
        className={`topnav-link nav-group-trigger${isActive ? ' topnav-link--active' : ''}`}
        onClick={() => navigate(to)}
        aria-expanded={open}
      >
        <span className="material-symbols-outlined topnav-link-icon">{icon}</span>
        <span>{label}</span>
        <span className={`material-symbols-outlined nav-chevron${open ? ' nav-chevron--open' : ''}`}>
          expand_more
        </span>
      </button>

      {/* Dropdown card */}
      <div className={`nav-dropdown-card${open ? ' nav-dropdown-card--open' : ''}`}
           onMouseEnter={show}
           onMouseLeave={hide}>
        <div className="nav-dropdown-inner">
          {children.map(({ label: cLabel, to: cTo, icon: cIcon, desc }) => (
            <NavLink
              key={cTo}
              to={cTo}
              className={({ isActive: cActive }) =>
                `nav-dropdown-item${cActive ? ' nav-dropdown-item--active' : ''}`
              }
              onClick={() => setOpen(false)}
            >
              <div className="nav-dropdown-item-icon">
                <span className="material-symbols-outlined">{cIcon}</span>
              </div>
              <div>
                <div className="nav-dropdown-item-label">{cLabel}</div>
                {desc && <div className="nav-dropdown-item-desc">{desc}</div>}
              </div>
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  )
}
