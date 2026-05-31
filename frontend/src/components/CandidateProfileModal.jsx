import React from 'react'

function calcAge(dob) {
  if (!dob) return null
  const today = new Date(), birth = new Date(dob)
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age
}

function formatDate(dob) {
  if (!dob) return null
  return new Date(dob).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })
}

export default function CandidateProfileModal({ candidate, onClose }) {
  if (!candidate) return null
  const initials = `${candidate.fname?.[0] || ''}${candidate.lname?.[0] || ''}`.toUpperCase()
  const age      = calcAge(candidate.dob)
  const birthday = formatDate(candidate.dob)

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Candidate Profile</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Header row avatar + name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 22, paddingBottom: 22, borderBottom: '1px solid rgba(196,198,205,0.2)' }}>
          <div style={{
            width: 60, height: 60, borderRadius: 'var(--radius-sm)',
            background: candidate.avatarColor || '#006397',
            display: 'grid', placeItems: 'center',
            fontSize: 20, fontWeight: 800, fontFamily: 'var(--font-headline)',
            color: 'white', flexShrink: 0,
          }}>
            {initials}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: 18, color: 'var(--text-primary)' }}>
              {candidate.fname} {candidate.lname}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{candidate.email}</div>
          </div>
        </div>

        {/* Age & Birthday */}
        {(age !== null || birthday) && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
            {age !== null && (
              <div style={{ background: 'var(--glass-01)', borderRadius: 'var(--radius-sm)', padding: '12px 14px' }}>
                <div className="label-upper" style={{ marginBottom: 4 }}>Age</div>
                <div style={{ fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: 22, color: 'var(--text-primary)' }}>
                  {age} <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-secondary)' }}>years old</span>
                </div>
              </div>
            )}
            {birthday && (
              <div style={{ background: 'var(--glass-01)', borderRadius: 'var(--radius-sm)', padding: '12px 14px' }}>
                <div className="label-upper" style={{ marginBottom: 4 }}>Birthday</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginTop: 4 }}>{birthday}</div>
              </div>
            )}
          </div>
        )}

        {/* About */}
        {candidate.about && (
          <div style={{ marginBottom: 20 }}>
            <div className="label-upper" style={{ marginBottom: 8 }}>About</div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.75 }}>
              {candidate.about}
            </p>
          </div>
        )}

        {/* Skills */}
        {candidate.skills?.length > 0 && (
          <div>
            <div className="label-upper" style={{ marginBottom: 10 }}>Skills</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {candidate.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}
            </div>
          </div>
        )}

        {!candidate.about && !candidate.skills?.length && age === null && (
          <div className="empty-state" style={{ padding: '20px 0' }}>
            <div className="empty-state-sub">This candidate hasn't filled in their profile yet.</div>
          </div>
        )}
      </div>
    </div>
  )
}
