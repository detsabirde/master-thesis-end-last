import { useState, useEffect } from 'react'
import Topnav from '../../components/Topnav'

const PLATFORMS = ['udemy', 'coursera', 'youtube', 'freecodecamp', 'linkedin', 'pluralsight', 'mit', 'other']

const STORAGE_KEY = 'admin_custom_courses'

function loadCourses() {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch { return [] }
}

function saveCourses(courses) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(courses))
}

const EMPTY_FORM = {
  title: '', platform: 'udemy', url: '', desc: '', skill: '', featured: false
}

export default function AdminCourses() {
  const [courses, setCourses]   = useState(loadCourses)
  const [form, setForm]         = useState(EMPTY_FORM)
  const [editId, setEditId]     = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [msg, setMsg]           = useState({ type: '', text: '' })
  const [search, setSearch]     = useState('')

  const flash = (type, text) => {
    setMsg({ type, text })
    setTimeout(() => setMsg({ type: '', text: '' }), 3500)
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.url.trim()) {
      flash('error', 'Title and URL are required.')
      return
    }

    let updated
    if (editId !== null) {
      updated = courses.map((c, i) => i === editId ? { ...form, id: c.id } : c)
      flash('success', 'Course updated!')
      setEditId(null)
    } else {
      updated = [...courses, { ...form, id: Date.now() }]
      flash('success', 'Course added!')
    }
    setCourses(updated)
    saveCourses(updated)
    setForm(EMPTY_FORM)
    setShowForm(false)
  }

  const startEdit = (i) => {
    setForm({ ...courses[i] })
    setEditId(i)
    setShowForm(true)
    window.scrollTo(0, 0)
  }

  const deleteCourse = (i) => {
    if (!confirm('Delete this course?')) return
    const updated = courses.filter((_, idx) => idx !== i)
    setCourses(updated)
    saveCourses(updated)
    flash('success', 'Course deleted.')
  }

  const cancelForm = () => {
    setForm(EMPTY_FORM)
    setEditId(null)
    setShowForm(false)
  }

  const filtered = courses.filter(c =>
    [c.title, c.skill, c.platform, c.desc].join(' ').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1>Manage Courses</h1>
            <p>Add and curate recommended learning resources for candidates</p>
          </div>
          {!showForm && (
            <button className="btn btn-primary" onClick={() => { setShowForm(true); setEditId(null); setForm(EMPTY_FORM) }}>
              <span className="material-symbols-outlined" style={{ fontSize: 17 }}>add</span>
              Add Course
            </button>
          )}
        </div>

        {msg.text && (
          <div className={`alert alert-${msg.type}`} style={{ marginBottom: 20 }}>{msg.text}</div>
        )}

        {/* ── Add / Edit Form ── */}
        {showForm && (
          <div className="card" style={{ marginBottom: 28 }}>
            <div className="flex-between" style={{ marginBottom: 20 }}>
              <div style={{ fontFamily: 'var(--font-headline)', fontWeight: 700, fontSize: 16 }}>
                {editId !== null ? 'Edit Course' : 'Add New Course'}
              </div>
              <button className="modal-close" onClick={cancelForm}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 20px' }}>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Course Title *</label>
                  <input className="form-input" name="title" value={form.title} onChange={handleChange}
                    placeholder="e.g. React - The Complete Guide 2024" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Platform *</label>
                  <select className="form-select" name="platform" value={form.platform} onChange={handleChange}>
                    {PLATFORMS.map(p => (
                      <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Related Skill / Topic</label>
                  <input className="form-input" name="skill" value={form.skill} onChange={handleChange}
                    placeholder="e.g. react, python, machine learning" />
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">URL *</label>
                  <input className="form-input" name="url" value={form.url} onChange={handleChange}
                    placeholder="https://..." type="url" required />
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Short Description</label>
                  <textarea className="form-textarea" name="desc" value={form.desc} onChange={handleChange}
                    placeholder="Brief description of what this course covers…" rows={3} />
                </div>

                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                    <input type="checkbox" name="featured" checked={form.featured} onChange={handleChange}
                      style={{ accentColor: 'var(--accent)' }} />
                    <span style={{ fontSize: 13, fontWeight: 600 }}>Featured (pinned to top)</span>
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={cancelForm}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>save</span>
                  {editId !== null ? 'Save Changes' : 'Add Course'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ── Stats ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 28 }}>
          {[
            { label: 'Total Courses', value: courses.length, icon: 'school', color: 'var(--accent)' },
            { label: 'Featured', value: courses.filter(c => c.featured).length, icon: 'star', color: 'var(--warning)' },
            { label: 'Platforms', value: [...new Set(courses.map(c => c.platform))].length, icon: 'category', color: 'var(--success)' },
          ].map(s => (
            <div key={s.label} className="admin-stat-card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-sm)', background: 'var(--accent-subtle)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 22, color: s.color }}>{s.icon}</span>
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-headline)', fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Search & Table ── */}
        <div className="card">
          <div className="flex-between" style={{ marginBottom: 16 }}>
            <div className="label-upper">{filtered.length} course{filtered.length !== 1 ? 's' : ''}</div>
            <div style={{ position: 'relative' }}>
              <span className="material-symbols-outlined" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 16, color: 'var(--text-muted)' }}>search</span>
              <input className="form-input" placeholder="Search courses…" value={search}
                onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 34, width: 240 }} />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon material-symbols-outlined">school</span>
              <div className="empty-state-title">{courses.length === 0 ? 'No courses yet' : 'No results'}</div>
              <div className="empty-state-sub">
                {courses.length === 0
                  ? 'Add your first course recommendation using the button above.'
                  : 'Try a different search term.'}
              </div>
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Platform</th>
                    <th>Skill</th>
                    <th>Featured</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c, i) => (
                    <tr key={c.id || i}>
                      <td>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{c.title}</div>
                          {c.desc && (
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, maxWidth: 380, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                              {c.desc}
                            </div>
                          )}
                          <a href={c.url} target="_blank" rel="noreferrer"
                            style={{ fontSize: 11, color: 'var(--accent-text)', marginTop: 2, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                            <span className="material-symbols-outlined" style={{ fontSize: 11 }}>open_in_new</span>
                            {c.url.length > 50 ? c.url.slice(0, 50) + '…' : c.url}
                          </a>
                        </div>
                      </td>
                      <td>
                        <span className={`course-platform ${c.platform}`} style={{ textTransform: 'capitalize' }}>
                          {c.platform}
                        </span>
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        {c.skill || <span style={{ color: 'var(--text-muted)' }}></span>}
                      </td>
                      <td>
                        {c.featured
                          ? <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--warning)', fontVariationSettings: "'FILL' 1" }}>star</span>
                          : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}></span>}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => startEdit(courses.indexOf(c))}>
                            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>edit</span>
                            Edit
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteCourse(courses.indexOf(c))}>
                            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── Note about default courses ── */}
        <div className="card" style={{ marginTop: 20, background: 'var(--glass-01)', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--accent-text)', flexShrink: 0, marginTop: 1 }}>info</span>
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>Note:</strong> The platform also has a built-in course database that automatically maps to candidate skills. Courses you add here will be shown in the <em>Courses</em> page as additional recommendations. Courses are stored locally and visible to all candidates.
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
