import { useState, useEffect } from "react";
import Topnav from '../components/Topnav';
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import LocationPicker from "../components/LocationPicker";

const AVATAR_COLORS = [
  "#006397", "#10b981", "#ef4444", "#f59e0b",
  "#47d6ff", "#8b5cf6", "#f97316", "#ec4899",
];

const WILAYAS = [
  'Adrar','Chlef','Laghouat','Oum El Bouaghi','Batna','Béjaïa','Biskra','Béchar',
  'Blida','Bouira','Tamanrasset','Tébessa','Tlemcen','Tiaret','Tizi Ouzou','Alger',
  'Djelfa','Jijel','Sétif','Saïda','Skikda','Sidi Bel Abbès','Annaba','Guelma',
  'Constantine','Médéa','Mostaganem',"M'Sila",'Mascara','Ouargla','Oran','El Bayadh',
  'Illizi','Bordj Bou Arreridj','Boumerdès','El Tarf','Tindouf','Tissemsilt',
  'El Oued','Khenchela','Souk Ahras','Tipaza','Mila','Aïn Defla','Naâma',
  'Aïn Témouchent','Ghardaïa','Relizane','Timimoun','Touggourt',
]
const SECTORS = [
  'Technology','Finance','Healthcare','Education','Construction','Retail',
  'Manufacturing','Logistics','Energy','Telecommunications','Media','Agriculture',
  'Tourism','Real Estate','Legal','Consulting','Other',
]
const COMPANY_SIZES = ['1-10','11-50','51-200','201-500','500+']

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [activeTab, setActiveTab] = useState('personal');

  const [form, setForm] = useState({
    fname: "", lname: "", email: "", about: "", skills: "",
    currentPassword: "", newPassword: "", confirmNewPassword: "",
    avatarColor: "#006397", dob: "",
  });

  // Company-specific fields (recruiter only)
  const [companyForm, setCompanyForm] = useState({
    company: "", companyAbout: "", companySector: "",
    companySize: "", companyWilaya: "", companyWebsite: "",
    companyLogo: "", companyBanner: "",
    companyLat: "", companyLng: "",
  });

  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [savingCo, setSavingCo] = useState(false);
  const [msg, setMsg]           = useState({ type: "", text: "" });
  const [msgCo, setMsgCo]       = useState({ type: "", text: "" });

  const flash  = (type, text) => { setMsg({type,text});   setTimeout(() => setMsg({type:'',text:''}), 3500) }
  const flashCo= (type, text) => { setMsgCo({type,text}); setTimeout(() => setMsgCo({type:'',text:''}), 3500) }

  useEffect(() => {
    api.get("/auth/me").then((r) => {
      const u = r.data;
      setForm(f => ({
        ...f,
        fname:       u.fname       || "",
        lname:       u.lname       || "",
        email:       u.email       || "",
        about:       u.about       || "",
        skills:      (u.skills     || []).join(", "),
        avatarColor: u.avatarColor || "#006397",
        dob:         u.dob ? u.dob.split('T')[0] : "",
      }));
      if (u.role === 'recruiter') {
        setCompanyForm({
          company:       u.company       || "",
          companyAbout:  u.companyAbout  || "",
          companySector: u.companySector || "",
          companySize:   u.companySize   || "",
          companyWilaya: u.companyWilaya || "",
          companyWebsite:u.companyWebsite|| "",
          companyLogo:   u.companyLogo   || "",
          companyBanner: u.companyBanner || "",
          companyLat:    u.companyCoordinates?.lat != null ? String(u.companyCoordinates.lat) : "",
          companyLng:    u.companyCoordinates?.lng != null ? String(u.companyCoordinates.lng) : "",
        });
      }
    }).finally(() => setLoading(false));
  }, []);

  const handle   = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleCo = (e) => setCompanyForm({ ...companyForm, [e.target.name]: e.target.value });

  // ── Save personal profile ──────────────────────────────────────────────────
  const saveProfile = async (e) => {
    e.preventDefault();
    if (form.newPassword && form.newPassword !== form.confirmNewPassword)
      return flash("error", "New passwords do not match.");
    setSaving(true);
    try {
      const payload = {
        fname: form.fname, lname: form.lname, email: form.email,
        about: form.about, skills: form.skills, avatarColor: form.avatarColor,
        dob: form.dob || null,
      };
      if (form.newPassword) {
        payload.currentPassword = form.currentPassword;
        payload.newPassword     = form.newPassword;
      }
      const { data } = await api.put("/auth/profile", payload);
      updateUser(data.user);
      setForm(f => ({ ...f, currentPassword: "", newPassword: "", confirmNewPassword: "" }));
      flash("success", "Profile updated successfully!");
    } catch (err) {
      flash("error", err.response?.data?.message || "Update failed.");
    } finally { setSaving(false); }
  };

  // ── Save company profile ───────────────────────────────────────────────────
  const saveCompany = async (e) => {
    e.preventDefault();
    setSavingCo(true);
    try {
      const payload = {
        company:       companyForm.company,
        companyAbout:  companyForm.companyAbout,
        companySector: companyForm.companySector,
        companySize:   companyForm.companySize,
        companyWilaya: companyForm.companyWilaya,
        companyWebsite:companyForm.companyWebsite,
        companyLogo:   companyForm.companyLogo,
        companyBanner: companyForm.companyBanner,
        companyCoordinates: {
          lat: companyForm.companyLat ? parseFloat(companyForm.companyLat) : null,
          lng: companyForm.companyLng ? parseFloat(companyForm.companyLng) : null,
        },
      };
      const { data } = await api.put("/auth/profile", payload);
      updateUser(data.user);
      flashCo("success", "Company profile updated!");
    } catch (err) {
      flashCo("error", err.response?.data?.message || "Update failed.");
    } finally { setSavingCo(false); }
  };

  const initials = user ? `${user.fname?.[0] || ''}${user.lname?.[0] || ''}`.toUpperCase() : "?";
  const isRecruiter = user?.role === 'recruiter';

  if (loading) return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">
        <div className="empty-state"><div className="spinner" style={{ width: 28, height: 28 }} /></div>
      </main>
    </div>
  );

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">
        <div className="page-header">
          <h1>Profile &amp; Settings</h1>
          <p>{isRecruiter ? 'Manage your account and company branding' : 'Manage your personal information and account settings'}</p>
        </div>

        {/* ── Tabs (recruiter only) ─────────────────────── */}
        {isRecruiter && (
          <div className="company-tabs" style={{ marginBottom:28 }}>
            <button className={`company-tab${activeTab==='personal' ? ' company-tab--active' : ''}`}
              onClick={() => setActiveTab('personal')}>
              <span className="material-symbols-outlined" style={{ fontSize:17 }}>manage_accounts</span>
              Personal Info
            </button>
            <button className={`company-tab${activeTab==='company' ? ' company-tab--active' : ''}`}
              onClick={() => setActiveTab('company')}>
              <span className="material-symbols-outlined" style={{ fontSize:17 }}>domain</span>
              Company Profile
            </button>
          </div>
        )}

        {/* ════════════════════════════════
            TAB 1: Personal Info
            ════════════════════════════════ */}
        {activeTab === 'personal' && (
          <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 24, alignItems: "start" }}>

            {/* Left — Avatar card */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="card" style={{ textAlign: "center", padding: "32px 24px" }}>
                <div style={{
                  width: 84, height: 84, borderRadius: "var(--radius-sm)",
                  background: form.avatarColor,
                  display: "grid", placeItems: "center",
                  fontSize: 28, fontWeight: 800,
                  fontFamily: "var(--font-headline)", color: "white",
                  margin: "0 auto 16px",
                }}>
                  {initials}
                </div>
                <div style={{ fontFamily: "var(--font-headline)", fontWeight: 800, fontSize: 17, color: "var(--text-primary)", marginBottom: 2 }}>
                  {form.fname} {form.lname}
                </div>
                <div style={{ fontSize: 11, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 20 }}>
                  {user?.role}
                </div>
                <div className="label-upper" style={{ marginBottom: 10 }}>Avatar color</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                  {AVATAR_COLORS.map((c) => (
                    <div key={c} onClick={() => setForm({ ...form, avatarColor: c })} style={{
                      width: 26, height: 26, borderRadius: "50%", background: c, cursor: "pointer",
                      border: form.avatarColor === c ? "2.5px solid var(--text-primary)" : "2px solid transparent",
                      boxShadow: form.avatarColor === c ? `0 0 0 2px ${c}` : "none",
                      transition: "all 0.15s",
                    }} />
                  ))}
                </div>
              </div>
            </div>

            {/* Right — Personal Form */}
            <form onSubmit={saveProfile}>
              {msg.text && <div className={`alert alert-${msg.type}`} style={{ marginBottom:16 }}>{msg.text}</div>}

              <div className="card" style={{ marginBottom: 16 }}>
                <div className="pj-section-title">
                  <span className="material-symbols-outlined">person</span>
                  Personal Information
                </div>
                <div className="form-stack">
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div className="form-group">
                      <label className="form-label">First name</label>
                      <input className="form-input" name="fname" value={form.fname} onChange={handle} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Last name</label>
                      <input className="form-input" name="lname" value={form.lname} onChange={handle} required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email address</label>
                    <input className="form-input" type="email" name="email" value={form.email} onChange={handle} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date of birth</label>
                    <input className="form-input" type="date" name="dob"
                      max={new Date().toISOString().split('T')[0]}
                      value={form.dob} onChange={handle} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">About me</label>
                    <textarea className="form-textarea" name="about" placeholder="Write a short bio…" value={form.about} onChange={handle} style={{ minHeight: 90 }} />
                  </div>
                  {user?.role === "candidate" && (
                    <div className="form-group">
                      <label className="form-label">Skills</label>
                      <input className="form-input" name="skills" placeholder="Python, React, MongoDB  (comma-separated)" value={form.skills} onChange={handle} />
                    </div>
                  )}
                </div>
              </div>

              <div className="card" style={{ marginBottom: 20 }}>
                <div className="pj-section-title">
                  <span className="material-symbols-outlined">lock</span>
                  Change Password
                </div>
                <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 16 }}>Leave blank to keep current password</div>
                <div className="form-stack">
                  <div className="form-group">
                    <label className="form-label">Current password</label>
                    <input className="form-input" type="password" name="currentPassword" placeholder="Your current password" value={form.currentPassword} onChange={handle} />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div className="form-group">
                      <label className="form-label">New password</label>
                      <input className="form-input" type="password" name="newPassword" placeholder="Min. 6 characters" value={form.newPassword} onChange={handle} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Confirm new password</label>
                      <input className="form-input" type="password" name="confirmNewPassword" placeholder="Repeat new password"
                        value={form.confirmNewPassword} onChange={handle}
                        style={form.confirmNewPassword ? {
                          borderColor: form.confirmNewPassword === form.newPassword ? "var(--success)" : "var(--error)"
                        } : {}} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-12" style={{ justifyContent: "flex-end" }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <><span className="spinner" /> Saving…</> : "✓ Save Changes"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ════════════════════════════════
            TAB 2: Company Profile (recruiter)
            ════════════════════════════════ */}
        {activeTab === 'company' && isRecruiter && (
          <form onSubmit={saveCompany}>
            {msgCo.text && <div className={`alert alert-${msgCo.type}`} style={{ marginBottom:16 }}>{msgCo.text}</div>}

            <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:24, alignItems:'start' }}>
              <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

                {/* Branding card */}
                <div className="card">
                  <div className="pj-section-title">
                    <span className="material-symbols-outlined">domain</span>
                    Company Branding
                  </div>
                  <div className="form-stack">
                    <div className="form-group">
                      <label className="form-label">Company Name *</label>
                      <input className="form-input" name="company" value={companyForm.company} onChange={handleCo} placeholder="e.g. Acme Corporation" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">About / Mission</label>
                      <textarea className="form-textarea" name="companyAbout" style={{ minHeight:110 }}
                        placeholder="Describe your company's mission, culture, and what makes it a great place to work…"
                        value={companyForm.companyAbout} onChange={handleCo} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Logo URL</label>
                      <input className="form-input" name="companyLogo" value={companyForm.companyLogo} onChange={handleCo}
                        placeholder="https://example.com/logo.png" />
                      <span style={{ fontSize:11, color:'var(--text-muted)', marginTop:4, display:'block' }}>
                        Paste a direct URL to your logo (PNG/JPG). Shown in job cards and map pins.
                      </span>
                      {companyForm.companyLogo && (
                        <div style={{ marginTop:10, display:'flex', alignItems:'center', gap:12 }}>
                          <img src={companyForm.companyLogo} alt="Logo preview"
                            style={{ width:48, height:48, borderRadius:'var(--radius-sm)', objectFit:'cover', border:'1px solid var(--glass-border)' }}
                            onError={e => { e.target.style.display='none' }} />
                          <span style={{ fontSize:12, color:'var(--text-muted)' }}>Logo preview</span>
                        </div>
                      )}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Banner URL</label>
                      <input className="form-input" name="companyBanner" value={companyForm.companyBanner} onChange={handleCo}
                        placeholder="https://example.com/banner.jpg" />
                      <span style={{ fontSize:11, color:'var(--text-muted)', marginTop:4, display:'block' }}>
                        Wide image shown at the top of your company profile page (1200×400px recommended)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Company Details */}
                <div className="card">
                  <div className="pj-section-title">
                    <span className="material-symbols-outlined">info</span>
                    Company Details
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                    <div className="form-group">
                      <label className="form-label">Sector / Industry</label>
                      <select className="form-select" name="companySector" value={companyForm.companySector} onChange={handleCo}>
                        <option value="">— Select sector —</option>
                        {SECTORS.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Company Size</label>
                      <select className="form-select" name="companySize" value={companyForm.companySize} onChange={handleCo}>
                        <option value="">— Select size —</option>
                        {COMPANY_SIZES.map(s => <option key={s} value={s}>{s} employees</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Wilaya (HQ)</label>
                      <select className="form-select" name="companyWilaya" value={companyForm.companyWilaya} onChange={handleCo}>
                        <option value="">— Select wilaya —</option>
                        {WILAYAS.map(w => <option key={w}>{w}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Website</label>
                      <input className="form-input" name="companyWebsite" value={companyForm.companyWebsite} onChange={handleCo}
                        placeholder="https://yourcompany.com" />
                    </div>
                    <div className="form-group" style={{ gridColumn: '1 / -1', marginTop: 10 }}>
                      <label className="form-label">Map Pin Location</label>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>
                        Click anywhere on the map to accurately place your company's location. This will be used for all your job postings.
                      </div>
                      <LocationPicker 
                        selectedWilaya={companyForm.companyWilaya}
                        coordinates={{ lat: companyForm.companyLat ? parseFloat(companyForm.companyLat) : null, lng: companyForm.companyLng ? parseFloat(companyForm.companyLng) : null }}
                        setCoordinates={(coords) => setCompanyForm({ ...companyForm, companyLat: coords.lat, companyLng: coords.lng })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right preview column */}
              <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

                {/* Live preview */}
                <div className="card" style={{ overflow:'hidden', padding:0 }}>
                  <div style={{ fontSize:12, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', padding:'14px 18px', borderBottom:'1px solid var(--glass-border)', color:'var(--text-muted)' }}>
                    Profile Preview
                  </div>
                  {/* Mini banner */}
                  <div style={{ height:80, background: companyForm.companyBanner ? `url(${companyForm.companyBanner}) center/cover` : 'linear-gradient(135deg, rgba(124,58,237,0.4), rgba(236,72,153,0.2))', position:'relative' }}>
                    {/* Avatar */}
                    <div style={{
                      position:'absolute', bottom:-24, left:16,
                      width:50, height:50, borderRadius:'50%',
                      border:'3px solid var(--bg-base)',
                      overflow:'hidden', background: companyForm.companyLogo ? 'transparent' : (user?.avatarColor || '#7c3aed'),
                      display:'grid', placeItems:'center',
                      fontFamily:'var(--font-headline)', fontWeight:800, fontSize:15, color:'white',
                    }}>
                      {companyForm.companyLogo
                        ? <img src={companyForm.companyLogo} style={{ width:'100%', height:'100%', objectFit:'cover' }} onError={() => {}} />
                        : (companyForm.company || 'Co').slice(0,2).toUpperCase()
                      }
                    </div>
                  </div>
                  <div style={{ padding:'36px 18px 18px' }}>
                    <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, fontSize:16 }}>{companyForm.company || 'Company Name'}</div>
                    <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:3 }}>{companyForm.companySector || 'Industry'}</div>
                    {companyForm.companyAbout && (
                      <p style={{ fontSize:12, color:'var(--text-secondary)', lineHeight:1.65, marginTop:12,
                        overflow:'hidden', display:'-webkit-box', WebkitLineClamp:3, WebkitBoxOrient:'vertical' }}>
                        {companyForm.companyAbout}
                      </p>
                    )}
                    <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginTop:12 }}>
                      {companyForm.companyWilaya && (
                        <span className="jd-meta-chip" style={{ fontSize:10 }}>📍 {companyForm.companyWilaya}</span>
                      )}
                      {companyForm.companySize && (
                        <span className="jd-meta-chip" style={{ fontSize:10 }}>👥 {companyForm.companySize} employees</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="card" style={{ background:'var(--glass-01)', fontSize:13, color:'var(--text-secondary)', lineHeight:1.7 }}>
                  <span className="material-symbols-outlined" style={{ fontSize:16, color:'var(--accent-text)', verticalAlign:'middle', marginRight:6 }}>tips_and_updates</span>
                  Your company profile is public to all logged-in candidates. Fill in as many fields as possible to attract top talent.
                </div>
              </div>
            </div>

            <div style={{ display:'flex', justifyContent:'flex-end', marginTop:20 }}>
              <button type="submit" className="btn btn-primary" disabled={savingCo}>
                {savingCo ? <><span className="spinner" /> Saving…</> : <>
                  <span className="material-symbols-outlined" style={{ fontSize:16 }}>save</span>
                  Save Company Profile
                </>}
              </button>
            </div>
          </form>
        )}

      </main>
    </div>
  );
}
