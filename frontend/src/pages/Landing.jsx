import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'

function useCounter(target, duration = 2000) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let start = 0
    const step = target / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration])
  return count
}

const steps = [
  { n: '01', icon: 'upload_file', title: 'Upload your CV', desc: 'Candidates upload their CV in PDF or DOCX. Our engine extracts every skill, experience, and qualification automatically.' },
  { n: '02', icon: 'work', title: 'Recruiter posts a job', desc: 'Recruiters describe the role and list required skills. The more detail, the more accurate the AI matching.' },
  { n: '03', icon: 'psychology', title: 'AI computes the match', desc: 'Our transformer model encodes both texts into semantic vectors and computes a precise compatibility score 0–100.' },
  { n: '04', icon: 'leaderboard', title: 'Ranked results', desc: 'Recruiters see candidates ranked best-first. No more reading 200 CVs the best matches are always at the top.' },
]

const techStack = [
  { label: 'Node.js', sublabel: 'Backend API' },
  { label: 'React', sublabel: 'Frontend' },
  { label: 'MongoDB', sublabel: 'Database' },
  { label: 'Python', sublabel: 'AI Engine' },
  { label: 'MiniLM', sublabel: 'Transformer' },
  { label: 'TF-IDF', sublabel: 'NLP' },
]

export default function Landing() {
  const c1 = useCounter(80)
  const c2 = useCounter(10)
  const c3 = useCounter(80)

  return (
    <div style={{ minHeight: '100vh', color: 'var(--text-primary)', fontFamily: 'var(--font-body)' }}>

      {/* ── Navbar ─────────────────────────────────── */}
      <nav className="landing-nav">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, display: 'grid', placeItems: 'center' }}>
            <img src="/logo.svg" alt="Tawdify Logo" style={{ width: '100%', height: '100%' }} />
          </div>
          <div className="landing-nav-logo">Tawdify</div>
        </div>
        <div className="landing-nav-links">
          {[
            { label: 'How it works', id: 'how-it-works' },
            { label: 'For Candidates', id: 'for-candidates' },
            { label: 'For Recruiters', id: 'for-recruiters' },
          ].map(l => (
            <span key={l.label} className="landing-nav-link" onClick={() => document.getElementById(l.id)?.scrollIntoView({ behavior: 'smooth' })} style={{ cursor: 'pointer' }}>
              {l.label}
            </span>
          ))}
        </div>
        <div className="landing-nav-actions">
          <Link to="/login"><button className="btn btn-ghost">Sign In</button></Link>
          <Link to="/register"><button className="btn btn-primary">Get Started</button></Link>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────── */}
      <section style={{ position: 'relative', overflow: 'hidden', padding: '100px 0 80px', background: '#ffffff' }}>
        {/* Soft blue ambient orbs */}
        <div style={{ position: 'absolute', top: -150, left: '5%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,102,255,0.07) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -80, right: '8%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,180,216,0.06) 0%, transparent 65%)', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 60px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center', position: 'relative', zIndex: 1 }}>

          {/* Left */}
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', background: 'var(--accent-subtle)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 'var(--radius-full)', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent-text)', marginBottom: 28 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 14, fontVariationSettings: "'FILL' 1" }}>psychology</span>
              AI Recruitment Platform
            </div>

            <h1 style={{ fontFamily: 'var(--font-headline)', fontSize: 'clamp(38px,4.5vw,60px)', fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.03em', marginBottom: 22, color: 'var(--text-primary)' }}>
              Hiring System<br />
              <span style={{ background: 'var(--gradient-brand)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                AI powered recruitment tool.
              </span>
            </h1>

            <p style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 40, maxWidth: 480 }}>
              A recruitment platform where a artificial intelligence
              reads every CV and scores it against your job description, in milliseconds.
            </p>

            <div style={{ display: 'flex', gap: 14, marginBottom: 52 }}>
              <Link to="/register"><button className="btn btn-primary btn-lg">Start for free</button></Link>
              <Link to="/login"><button className="btn btn-ghost btn-lg">Sign in</button></Link>
            </div>

            {/* Animated counters */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 2 }}>
              {[
                { val: `${c1}%`, label: 'Matching accuracy' },
                { val: `${c2}×`, label: 'Faster screening' },
                { val: `${c3}ms`, label: 'Score per CV' },
              ].map((s, i) => (
                <div key={s.label} style={{
                  background: 'var(--glass-02)',
                  border: '1px solid var(--glass-border)',
                  backdropFilter: 'blur(16px)',
                  padding: '18px 20px',
                  borderRadius: i === 0 ? 'var(--radius) 0 0 var(--radius)' : i === 2 ? '0 var(--radius) var(--radius) 0' : '0',
                }}>
                  <div style={{ fontFamily: 'var(--font-headline)', fontSize: 26, fontWeight: 800, background: 'var(--gradient-brand)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', letterSpacing: '-0.03em' }}>{s.val}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right AI ranking card */}
          <div>
            <div style={{
              background: 'rgba(255,255,255,0.90)',
              border: '1px solid rgba(0,102,255,0.10)',
              borderRadius: 'var(--radius-xl)',
              padding: 28,
              backdropFilter: 'blur(32px) saturate(200%)',
              WebkitBackdropFilter: 'blur(32px) saturate(200%)',
              boxShadow: '0 8px 40px rgba(0,102,255,0.10), 0 2px 12px rgba(0,0,0,0.06)',
            }}>

              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-headline)', fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>Senior Backend Developer</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>TechCorp · Node.js, MongoDB, Docker</div>
                </div>
                <div style={{ width: 36, height: 36, background: 'var(--accent-subtle)', border: '1px solid rgba(0,102,255,0.2)', borderRadius: 'var(--radius-sm)', display: 'grid', placeItems: 'center' }}>
                  <span className="material-symbols-outlined" style={{ color: 'var(--accent-text)', fontSize: 20 }}>work</span>
                </div>
              </div>

              <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 14 }}>AI Candidate Ranking</div>

              {[
                { name: 'Amina K.', role: '5y Node.js', score: 94, color: '#7c3aed' },
                { name: 'Yusuf M.', role: '3y Backend Dev', score: 74, color: '#8b5cf6' },
                { name: 'Sara B.', role: '2y Full-Stack', score: 47, color: '#a78bfa' },
                { name: 'Karim L.', role: '1y Junior Dev', score: 22, color: '#6d28d9' },
              ].map((c, i) => {
                const barClr = c.score >= 70 ? '#10b981' : c.score >= 40 ? '#f59e0b' : '#f43f5e'
                return (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10,
                    padding: '10px 12px',
                    background: i === 0 ? 'rgba(0,102,255,0.06)' : 'rgba(0,0,0,0.02)',
                    border: `1px solid ${i === 0 ? 'rgba(0,102,255,0.15)' : 'rgba(0,0,0,0.06)'}`,
                    borderRadius: 'var(--radius-sm)',
                  }}>
                    <div style={{ width: 22, fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: 13, color: i === 0 ? 'var(--accent-text)' : 'var(--text-muted)', textAlign: 'center' }}>
                      {i + 1}
                    </div>
                    <div style={{ width: 32, height: 32, borderRadius: 'var(--radius-xs)', background: c.color, display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 700, color: 'white', fontFamily: 'var(--font-headline)', flexShrink: 0 }}>
                      {c.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.role}</div>
                    </div>
                    <div style={{ width: 120 }}>
                      <div style={{ height: 4, background: 'rgba(0,0,0,0.08)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginBottom: 3 }}>
                        <div style={{ height: '100%', width: `${c.score}%`, background: barClr, borderRadius: 'var(--radius-full)' }} />
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: barClr, textAlign: 'right' }}>{c.score}%</div>
                    </div>
                  </div>
                )
              })}

              <div style={{ marginTop: 14, padding: '10px 14px', background: 'var(--accent-subtle)', border: '1px solid rgba(0,102,255,0.15)', borderRadius: 'var(--radius-sm)', fontSize: 12, color: 'var(--accent-text)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 14, fontVariationSettings: "'FILL' 1" }}>bolt</span>
                4 candidates ranked in 0.8 seconds
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ────────────────────────── */}
      <section id="how-it-works" style={{ padding: '80px 0', background: '#f8f9ff', borderTop: '1px solid rgba(0,102,255,0.07)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 60px' }}>
          <div style={{ marginBottom: 52 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent-text)', marginBottom: 10 }}>Process</div>
            <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: 32, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>How it works</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20 }}>
            {steps.map((s, i) => (
              <div key={i} style={{ position: 'relative' }}>
                {i < steps.length - 1 && (
                  <div style={{ position: 'absolute', top: 22, left: 'calc(50% + 28px)', right: '-50%', height: 1, background: 'linear-gradient(90deg, rgba(0,102,255,0.25), transparent)', zIndex: 0 }} />
                )}
                <div style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(0,102,255,0.08)', borderRadius: 'var(--radius)', padding: '24px 20px', boxShadow: '0 2px 16px rgba(0,102,255,0.06)', position: 'relative', zIndex: 1, transition: 'all 0.25s ease' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-sm)', background: 'var(--gradient-brand)', display: 'grid', placeItems: 'center', flexShrink: 0, boxShadow: 'var(--shadow-glow-sm)' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'white', fontVariationSettings: "'FILL' 1" }}>{s.icon}</span>
                    </div>
                    <span style={{ fontFamily: 'var(--font-headline)', fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.1em' }}>{s.n}</span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-headline)', fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>{s.title}</h3>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Two roles ────────────────────────────── */}
      <section style={{ padding: '80px 0', background: '#ffffff', borderTop: '1px solid rgba(0,102,255,0.07)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 60px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

          {/* Candidate */}
          <div id="for-candidates" style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(0,102,255,0.08)', borderRadius: 'var(--radius-lg)', padding: 36, boxShadow: '0 4px 24px rgba(0,102,255,0.06)' }}>
            <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-sm)', background: 'var(--accent-subtle)', border: '1px solid rgba(0,102,255,0.15)', display: 'grid', placeItems: 'center', marginBottom: 20 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 24, color: 'var(--accent-text)', fontVariationSettings: "'FILL' 1" }}>person</span>
            </div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent-text)', marginBottom: 8 }}>For Candidates</div>
            <h3 style={{ fontFamily: 'var(--font-headline)', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 12, letterSpacing: '-0.02em' }}>
              Your CV,<br />presented at its best
            </h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: 24 }}>
              Upload once, apply everywhere. Track your application status in real time.
              The AI understands your experience even when the words don't match exactly.
            </p>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {['Upload PDF or DOCX CV', 'Apply to jobs in one click', 'Track application status', 'Build a skills profile'].map(f => (
                <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text-secondary)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--success)', fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                  {f}
                </li>
              ))}
            </ul>
            <div style={{ marginTop: 28 }}>
              <Link to="/register"><button className="btn btn-secondary">Join as candidate</button></Link>
            </div>
          </div>

          {/* Recruiter */}
          <div id="for-recruiters" style={{ background: 'linear-gradient(135deg, rgba(0,102,255,0.04) 0%, rgba(0,180,216,0.04) 100%)', border: '1px solid rgba(0,102,255,0.12)', borderRadius: 'var(--radius-lg)', padding: 36, position: 'relative', overflow: 'hidden', boxShadow: '0 4px 24px rgba(0,102,255,0.06)' }}>
            <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-sm)', background: 'var(--gradient-brand)', display: 'grid', placeItems: 'center', marginBottom: 20, boxShadow: 'var(--shadow-glow-sm)', position: 'relative' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 24, color: 'white', fontVariationSettings: "'FILL' 1" }}>domain</span>
            </div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent-text)', marginBottom: 8, position: 'relative' }}>For Recruiters</div>
            <h3 style={{ fontFamily: 'var(--font-headline)', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 12, letterSpacing: '-0.02em', position: 'relative' }}>
              Find the right person,<br />not just the right keywords
            </h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: 24, position: 'relative' }}>
              Post a job, let the AI screen all applicants, and get a ranked list in seconds.
              Accept, reject, or review candidates with one click.
            </p>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, position: 'relative' }}>
              {['Post job offers with skill requirements', 'AI ranks every applicant automatically', 'View CV inline or download', 'Manage application status pipeline'].map(f => (
                <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text-secondary)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--accent-text)', fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                  {f}
                </li>
              ))}
            </ul>
            <div style={{ marginTop: 28, position: 'relative' }}>
              <Link to="/register"><button className="btn btn-primary">Join as recruiter</button></Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Tech Stack ──────────────────────────────── */}
      {/* <section style={{ padding: '60px 0', borderTop: '1px solid var(--glass-border)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 60px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 24 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>Technology Stack</div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Built with modern, production-grade tools</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {techStack.map(t => (
                <div key={t.label} style={{ background: 'var(--glass-02)', border: '1px solid var(--glass-border)', backdropFilter: 'blur(12px)', borderRadius: 'var(--radius-sm)', padding: '10px 18px', textAlign: 'center', transition: 'all 0.2s' }}>
                  <div style={{ fontFamily: 'var(--font-headline)', fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>{t.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{t.sublabel}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section> */}

      {/* ── CTA footer ────────────────────────── */}
      <section style={{ padding: '100px 60px', textAlign: 'center', background: '#f8f9ff', borderTop: '1px solid rgba(0,102,255,0.07)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 800, height: 400, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,102,255,0.07) 0%, transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ maxWidth: 560, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: 40, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 16 }}>
            Ready to hire{' '}
            <span style={{ background: 'var(--gradient-brand)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              smarter?
            </span>
          </h2>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 40 }}>
            Create your account and experience AI-powered recruitment in under 5 minutes.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center' }}>
            <Link to="/register"><button className="btn btn-primary btn-lg">Create free account</button></Link>
            <Link to="/login"><button className="btn btn-ghost btn-lg">Sign in</button></Link>
          </div>
        </div>
      </section>

    </div>
  )
}
