import { useState } from 'react'
import Topnav from '../../components/Topnav'

const empty = { name:'', email:'', phone:'', location:'', title:'', summary:'', experience:[{company:'',role:'',period:'',desc:''}], education:[{school:'',degree:'',year:''}], skills:'', languages:'' }

export default function CVBuilder() {
  const [form, setForm]     = useState(empty)
  const [printing, setPrint]= useState(false)

  const h = (field) => (e) => setForm({...form, [field]: e.target.value})

  const addExp = () => setForm({...form, experience:[...form.experience,{company:'',role:'',period:'',desc:''}]})
  const addEdu = () => setForm({...form, education:[...form.education,{school:'',degree:'',year:''}]})

  const setExp = (i,f,v) => {
    const exp = [...form.experience]; exp[i]={...exp[i],[f]:v}; setForm({...form,experience:exp})
  }
  const setEdu = (i,f,v) => {
    const edu = [...form.education]; edu[i]={...edu[i],[f]:v}; setForm({...form,education:edu})
  }
  const rmExp = (i) => setForm({...form,experience:form.experience.filter((_,j)=>j!==i)})
  const rmEdu = (i) => setForm({...form,education:form.education.filter((_,j)=>j!==i)})

  const handlePrint = () => { setPrint(true); setTimeout(() => { window.print(); setPrint(false) }, 100) }

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content" style={{maxWidth:'none'}}>
        <div className="page-header">
          <h1>CV Builder</h1>
          <p>Fill in your details and see a live preview of your CV</p>
        </div>

        <div className="cv-builder-grid">
          {/* Left — Form */}
          <div style={{display:'flex',flexDirection:'column',gap:16}}>

            {/* Personal */}
            <div className="card">
              <div style={{fontFamily:'var(--font-headline)',fontWeight:700,fontSize:14,color:'var(--text-primary)',marginBottom:16}}>👤 Personal Information</div>
              <div className="form-stack">
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input className="form-input" placeholder="Karim Brahmi" value={form.name} onChange={h('name')}/>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Job Title</label>
                    <input className="form-input" placeholder="Full Stack Developer" value={form.title} onChange={h('title')}/>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input className="form-input" placeholder="email@example.com" value={form.email} onChange={h('email')}/>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-input" placeholder="+213 555 123456" value={form.phone} onChange={h('phone')}/>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Location</label>
                    <input className="form-input" placeholder="M'Sila, Algeria" value={form.location} onChange={h('location')}/>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Professional Summary</label>
                  <textarea className="form-textarea" placeholder="Brief description of who you are and your main strengths…" value={form.summary} onChange={h('summary')} style={{minHeight:80}}/>
                </div>
              </div>
            </div>

            {/* Experience */}
            <div className="card">
              <div className="flex-between" style={{marginBottom:14}}>
                <div style={{fontFamily:'var(--font-headline)',fontWeight:700,fontSize:14,color:'var(--text-primary)'}}>💼 Experience</div>
                <button className="btn btn-ghost btn-sm" onClick={addExp}>+ Add</button>
              </div>
              {form.experience.map((ex,i) => (
                <div key={i} style={{background:'var(--glass-01)',borderRadius:'var(--radius-sm)',padding:14,marginBottom:10}}>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:10}}>
                    <div className="form-group">
                      <label className="form-label">Company</label>
                      <input className="form-input" placeholder="Google" value={ex.company} onChange={e=>setExp(i,'company',e.target.value)}/>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Role</label>
                      <input className="form-input" placeholder="Senior Developer" value={ex.role} onChange={e=>setExp(i,'role',e.target.value)}/>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Period</label>
                      <input className="form-input" placeholder="Jan 2022 – Present" value={ex.period} onChange={e=>setExp(i,'period',e.target.value)}/>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea className="form-textarea" placeholder="Key responsibilities and achievements…" value={ex.desc} onChange={e=>setExp(i,'desc',e.target.value)} style={{minHeight:60}}/>
                  </div>
                  {form.experience.length > 1 && (
                    <button className="btn btn-danger btn-sm" onClick={()=>rmExp(i)}>Remove</button>
                  )}
                </div>
              ))}
            </div>

            {/* Education */}
            <div className="card">
              <div className="flex-between" style={{marginBottom:14}}>
                <div style={{fontFamily:'var(--font-headline)',fontWeight:700,fontSize:14,color:'var(--text-primary)'}}>🎓 Education</div>
                <button className="btn btn-ghost btn-sm" onClick={addEdu}>+ Add</button>
              </div>
              {form.education.map((ed,i) => (
                <div key={i} style={{background:'var(--glass-01)',borderRadius:'var(--radius-sm)',padding:14,marginBottom:10}}>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 100px',gap:10}}>
                    <div className="form-group">
                      <label className="form-label">School / University</label>
                      <input className="form-input" placeholder="Univ. M'Sila" value={ed.school} onChange={e=>setEdu(i,'school',e.target.value)}/>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Degree</label>
                      <input className="form-input" placeholder="Master Informatique" value={ed.degree} onChange={e=>setEdu(i,'degree',e.target.value)}/>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Year</label>
                      <input className="form-input" placeholder="2025" value={ed.year} onChange={e=>setEdu(i,'year',e.target.value)}/>
                    </div>
                  </div>
                  {form.education.length > 1 && (
                    <button className="btn btn-danger btn-sm" style={{marginTop:6}} onClick={()=>rmEdu(i)}>Remove</button>
                  )}
                </div>
              ))}
            </div>

            {/* Skills & Languages */}
            <div className="card">
              <div style={{fontFamily:'var(--font-headline)',fontWeight:700,fontSize:14,color:'var(--text-primary)',marginBottom:14}}>🛠️ Skills & Languages</div>
              <div className="form-stack">
                <div className="form-group">
                  <label className="form-label">Technical Skills</label>
                  <input className="form-input" placeholder="React, Node.js, MongoDB, Docker, Python  (comma-separated)" value={form.skills} onChange={h('skills')}/>
                </div>
                <div className="form-group">
                  <label className="form-label">Languages</label>
                  <input className="form-input" placeholder="Arabic (Native), French (Fluent), English (Professional)" value={form.languages} onChange={h('languages')}/>
                </div>
              </div>
            </div>

            <button className="btn btn-primary btn-full" onClick={handlePrint}>
              <span className="material-symbols-outlined" style={{fontSize:16}}>print</span>
              Download / Print CV
            </button>
          </div>

          {/* Right — Live Preview */}
          <div style={{position:'sticky',top:24,alignSelf:'start'}}>
            <div className="label-upper" style={{marginBottom:12}}>Live Preview</div>
            <div className="cv-preview" id="cv-print-area">
              {form.name && <h1>{form.name}</h1>}
              {form.title && <div style={{fontSize:14,color:'var(--accent)',fontWeight:600,marginTop:2}}>{form.title}</div>}

              {(form.email||form.phone||form.location) && (
                <div style={{fontSize:12,color:'#555',marginTop:6,display:'flex',gap:16,flexWrap:'wrap'}}>
                  {form.email    && <span>✉ {form.email}</span>}
                  {form.phone    && <span>📞 {form.phone}</span>}
                  {form.location && <span>📍 {form.location}</span>}
                </div>
              )}

              {form.summary && (
                <>
                  <h2>Professional Summary</h2>
                  <p>{form.summary}</p>
                </>
              )}

              {form.experience.some(e=>e.company||e.role) && (
                <>
                  <h2>Experience</h2>
                  {form.experience.filter(e=>e.company||e.role).map((ex,i) => (
                    <div key={i} style={{marginBottom:12}}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                        <strong style={{fontSize:13}}>{ex.role} {ex.company && `@ ${ex.company}`}</strong>
                        <span style={{fontSize:11,color:'#777'}}>{ex.period}</span>
                      </div>
                      {ex.desc && <p style={{marginTop:4}}>{ex.desc}</p>}
                    </div>
                  ))}
                </>
              )}

              {form.education.some(e=>e.school||e.degree) && (
                <>
                  <h2>Education</h2>
                  {form.education.filter(e=>e.school||e.degree).map((ed,i) => (
                    <div key={i} style={{marginBottom:8,display:'flex',justifyContent:'space-between'}}>
                      <span style={{fontSize:13}}><strong>{ed.degree}</strong>{ed.school && ` — ${ed.school}`}</span>
                      <span style={{fontSize:11,color:'#777'}}>{ed.year}</span>
                    </div>
                  ))}
                </>
              )}

              {form.skills && (
                <>
                  <h2>Skills</h2>
                  <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                    {form.skills.split(',').map(s=>s.trim()).filter(Boolean).map(s => (
                      <span key={s} style={{padding:'3px 10px',background:'#EEF5FF',borderRadius:20,fontSize:11,color:'var(--accent)',fontWeight:600}}>{s}</span>
                    ))}
                  </div>
                </>
              )}

              {form.languages && (
                <>
                  <h2>Languages</h2>
                  <p>{form.languages}</p>
                </>
              )}

              {!form.name && !form.summary && (
                <div style={{textAlign:'center',padding:'40px 20px',color:'#aaa'}}>
                  <div style={{fontSize:32,marginBottom:12}}>📄</div>
                  <div>Start filling the form to see your CV preview</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
