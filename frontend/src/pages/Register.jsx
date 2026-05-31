import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fname:'', lname:'', email:'', password:'', confirmPassword:'', role:'candidate', dob:'', company:'' })
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault(); setError('')
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.')
    setLoading(true)
    try {
      await api.post('/auth/register', { fname:form.fname, lname:form.lname, email:form.email, password:form.password, role:form.role, dob:form.dob||null, company:form.company||'' })
      setSuccess(form.role === 'recruiter'
        ? 'Account created! Your account will be activated after admin approval.'
        : 'Account created! Redirecting to login…')
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) { setError(err.response?.data?.message || 'Registration failed.') }
    finally { setLoading(false) }
  }

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/google', { token: credentialResponse.credential })
      login(data.user, data.token)
      navigate('/jobs') // Google accounts default to candidate
    } catch (err) {
      setError(err.response?.data?.message || 'Google authentication failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card" style={{maxWidth:480}}>
        <div className="auth-logo">
          <img src="/logo.svg" alt="Tawdify Logo" style={{ width: 34, height: 34, marginRight: 10 }} />
          <span className="auth-logo-text">Tawdify</span>
        </div>
        <h2 className="auth-title">Create account</h2>
        <p className="auth-sub">Join Tawdify and get started today</p>

        {error   && <div className="alert alert-error"   style={{marginBottom:16}}>{error}</div>}
        {success && <div className="alert alert-success" style={{marginBottom:16}}>{success}</div>}

        <form onSubmit={submit} className="form-stack">
          {/* Role picker */}
          <div className="form-group" style={{ marginBottom: 8 }}>
            <label className="form-label">I am a…</label>
            <div className="segmented-control">
              <button 
                type="button" 
                className={`segment-btn ${form.role === 'candidate' ? 'active' : ''}`}
                onClick={() => setForm({ ...form, role: 'candidate' })}
              >
                Candidate
              </button>
              <button 
                type="button" 
                className={`segment-btn ${form.role === 'recruiter' ? 'active' : ''}`}
                onClick={() => setForm({ ...form, role: 'recruiter' })}
              >
                Recruiter
              </button>
            </div>
          </div>

          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <div className="form-group">
              <label className="form-label">First name</label>
              <input className="form-input" name="fname" placeholder="Karim" value={form.fname} onChange={handle} required/>
            </div>
            <div className="form-group">
              <label className="form-label">Last name</label>
              <input className="form-input" name="lname" placeholder="Brahmi" value={form.lname} onChange={handle} required/>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email address</label>
            <input className="form-input" type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handle} required/>
          </div>

          {form.role === 'recruiter' && (
            <div className="form-group">
              <label className="form-label">Company Name</label>
              <input className="form-input" name="company" placeholder="TechCorp Algeria" value={form.company} onChange={handle}/>
              <span style={{fontSize:11,color:'var(--text-muted)',marginTop:3}}>⏳ Your account will be reviewed by an admin before activation</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Date of birth</label>
            <input className="form-input" type="date" name="dob" max={new Date().toISOString().split('T')[0]} value={form.dob} onChange={handle}/>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" name="password" placeholder="Min. 6 characters" value={form.password} onChange={handle} required/>
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <input className="form-input" type="password" name="confirmPassword" placeholder="Repeat your password"
              value={form.confirmPassword} onChange={handle} required
              style={form.confirmPassword ? { borderColor: form.confirmPassword===form.password?'var(--success)':'var(--error)' } : {}}/>
            {form.confirmPassword && form.confirmPassword!==form.password &&
              <span style={{fontSize:12,color:'var(--error)',marginTop:2}}>Passwords do not match</span>}
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? <><span className="spinner"/> Creating account…</> : 'Create account'}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', margin: '24px 0' }}>
          <div style={{ flex: 1, height: 1, background: 'var(--glass-border)' }} />
          <div style={{ padding: '0 12px', fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Or register with</div>
          <div style={{ flex: 1, height: 1, background: 'var(--glass-border)' }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError('Google Sign-In was unsuccessful.')}
            useOneTap
            shape="rectangular"
            theme="outline"
            text="signup_with"
            size="large"
          />
        </div>

        <div className="auth-footer" style={{ marginTop: 24 }}>Already have an account? <Link to="/login">Sign in</Link></div>
      </div>
    </div>
  )
}
