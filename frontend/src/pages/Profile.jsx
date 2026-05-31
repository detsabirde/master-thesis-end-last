import { useState, useEffect, useCallback } from "react";
import Topnav from '../components/Topnav';
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import LocationPicker from "../components/LocationPicker";
import ImageCropperModal from "../components/ImageCropperModal";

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
];
const SECTORS = [
  'Technology','Finance','Healthcare','Education','Construction','Retail',
  'Manufacturing','Logistics','Energy','Telecommunications','Media','Agriculture',
  'Tourism','Real Estate','Legal','Consulting','Other',
];
const COMPANY_SIZES = ['1-10','11-50','51-200','201-500','500+'];

/** Convert /uploads/... relative paths to full absolute URL */
const resolveUrl = (src) => {
  if (!src) return null;
  if (src.startsWith("http")) return src;
  return `http://localhost:8080${src}`;
};

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [activeTab, setActiveTab] = useState('personal');

  const [form, setForm] = useState({
    fname: "", lname: "", email: "", about: "", skills: "",
    currentPassword: "", newPassword: "", confirmNewPassword: "",
    avatarColor: "#006397", dob: "",
  });

  const [companyForm, setCompanyForm] = useState({
    company: "", companyAbout: "", companySector: "",
    companySize: "", companyWilaya: "", companyCity: "", companyWebsite: "",
    companyLat: "", companyLng: "",
  });

  // Image URLs stored separately kept as relative paths from backend
  const [avatarImg,   setAvatarImg]   = useState(null); // relative or null
  const [logoImg,     setLogoImg]     = useState(null); // relative or null
  const [bannerImg,   setBannerImg]   = useState(null); // relative or null

  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [savingCo,  setSavingCo]  = useState(false);
  const [msg,       setMsg]       = useState({ type: "", text: "" });
  const [msgCo,     setMsgCo]     = useState({ type: "", text: "" });

  // Cropper modal state
  const [cropModal, setCropModal] = useState({ open: false, type: "avatar" });
  const [uploadingImg, setUploadingImg] = useState(null); // null | "avatar" | "logo" | "banner"

  const flash   = (type, text) => { setMsg({type,text});   setTimeout(() => setMsg({type:'',text:''}), 4000); };
  const flashCo = (type, text) => { setMsgCo({type,text}); setTimeout(() => setMsgCo({type:'',text:''}), 4000); };

  // ── Load user data ────────────────────────────────────────────────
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
      setAvatarImg(u.avatarImage || null);
      if (u.role === 'recruiter') {
        setCompanyForm({
          company:        u.company        || "",
          companyAbout:   u.companyAbout   || "",
          companySector:  u.companySector  || "",
          companySize:    u.companySize    || "",
          companyWilaya:  u.companyWilaya  || "",
          companyCity:    u.companyCity    || "",
          companyWebsite: u.companyWebsite || "",
          companyLat:     u.companyCoordinates?.lat != null ? String(u.companyCoordinates.lat) : "",
          companyLng:     u.companyCoordinates?.lng != null ? String(u.companyCoordinates.lng) : "",
        });
        setLogoImg(u.companyLogo   || null);
        setBannerImg(u.companyBanner || null);
      }
    }).finally(() => setLoading(false));
  }, []);

  const handle   = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleCo = (e) => setCompanyForm({ ...companyForm, [e.target.name]: e.target.value });

  // ── Upload cropped image to backend ──────────────────────────────
  const handleCropped = useCallback(async (blob) => {
    const type = cropModal.type;
    setUploadingImg(type);
    try {
      const fd = new FormData();
      fd.append("image", blob, "image.jpg");
      const { data } = await api.post(`/auth/upload-image?type=${type}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      updateUser(data.user);
      if (type === "avatar") { setAvatarImg(data.url); flash("success", "Profile photo updated!"); }
      if (type === "logo")   { setLogoImg(data.url);   flashCo("success", "Company logo updated!"); }
      if (type === "banner") { setBannerImg(data.url); flashCo("success", "Company banner updated!"); }
    } catch (err) {
      const fn = type === "avatar" ? flash : flashCo;
      fn("error", err.response?.data?.message || "Upload failed.");
    } finally {
      setUploadingImg(null);
    }
  }, [cropModal.type]); // eslint-disable-line

  // ── Remove image from backend ─────────────────────────────────────
  const removeImage = async (type) => {
    setUploadingImg(type);
    try {
      let payload = {};
      if (type === "avatar") payload = { avatarImage: null };
      if (type === "logo")   payload = { companyLogo: null };
      if (type === "banner") payload = { companyBanner: null };

      const { data } = await api.put("/auth/profile", payload);
      updateUser(data.user);
      if (type === "avatar") { setAvatarImg(null); flash("success", "Profile photo removed."); }
      if (type === "logo")   { setLogoImg(null);   flashCo("success", "Company logo removed."); }
      if (type === "banner") { setBannerImg(null); flashCo("success", "Company banner removed."); }
    } catch (err) {
      const fn = type === "avatar" ? flash : flashCo;
      fn("error", err.response?.data?.message || "Failed to remove image.");
    } finally {
      setUploadingImg(null);
    }
  };

  // ── Save personal profile ─────────────────────────────────────────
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

  // ── Save company profile ──────────────────────────────────────────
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
        companyCity:   companyForm.companyCity,
        companyWebsite:companyForm.companyWebsite,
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

  const initials    = user ? `${user.fname?.[0] || ''}${user.lname?.[0] || ''}`.toUpperCase() : "?";
  const isRecruiter = user?.role === 'recruiter';

  // Resolved absolute URLs for display
  const avatarUrl = resolveUrl(avatarImg);
  const logoUrl   = resolveUrl(logoImg);
  const bannerUrl = resolveUrl(bannerImg);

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

        {/* ── Tabs (recruiter only) */}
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

        {/* ══════════════════════════════════════
            TAB 1 Personal Info
            ══════════════════════════════════════ */}
        {activeTab === 'personal' && (
          <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 24, alignItems: "start" }}>

            {/* Left Avatar card */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="card" style={{ textAlign: "center", padding: "32px 24px" }}>

                {/* Avatar circle */}
                <div style={{ position: "relative", width: 84, height: 84, margin: "0 auto 16px" }}>
                  <div style={{
                    width: 84, height: 84, borderRadius: "50%",
                    background: avatarUrl ? "transparent" : form.avatarColor,
                    overflow: "hidden",
                    border: "3px solid var(--glass-border)",
                    position: "relative",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 28, fontWeight: 800,
                    fontFamily: "var(--font-headline)", color: "white",
                  }}>
                    {avatarUrl
                      ? <img src={avatarUrl} alt="Avatar"
                          style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover", display:"block" }}
                          onError={() => setAvatarImg(null)}
                        />
                      : initials
                    }
                  </div>
                  {/* Camera button */}
                  <button
                    type="button"
                    onClick={() => setCropModal({ open: true, type: "avatar" })}
                    disabled={!!uploadingImg}
                    style={{
                      position: "absolute", bottom: -2, right: -2,
                      width: 28, height: 28, borderRadius: "50%",
                      background: "var(--accent)", border: "2px solid var(--bg-card)",
                      display: "grid", placeItems: "center",
                      cursor: "pointer", color: "white",
                    }}
                    title="Upload profile photo"
                  >
                    {uploadingImg === "avatar"
                      ? <span className="spinner" style={{ width: 12, height: 12 }} />
                      : <span className="material-symbols-outlined" style={{ fontSize: 14 }}>photo_camera</span>
                    }
                  </button>
                </div>

                <div style={{ fontFamily:"var(--font-headline)", fontWeight:800, fontSize:17, color:"var(--text-primary)", marginBottom:2 }}>
                  {form.fname} {form.lname}
                </div>
                <div style={{ fontSize:11, color:"var(--text-secondary)", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:20 }}>
                  {user?.role}
                </div>

                {/* Upload / Remove avatar buttons */}
                <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:20 }}>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ width:"100%" }}
                    onClick={() => setCropModal({ open: true, type: "avatar" })}
                    disabled={!!uploadingImg}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize:15 }}>upload</span>
                    {uploadingImg === "avatar" ? "Uploading…" : "Upload photo"}
                  </button>
                  {avatarUrl && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ width:"100%", color:"var(--error)", borderColor:"rgba(244,63,94,0.3)" }}
                      onClick={() => removeImage("avatar")}
                      disabled={!!uploadingImg}
                    >
                      {uploadingImg === "avatar"
                        ? <><span className="spinner" style={{ width:12, height:12 }} /> Removing…</>
                        : <><span className="material-symbols-outlined" style={{ fontSize:14 }}>delete</span> Remove photo</>
                      }
                    </button>
                  )}
                </div>

                <div className="label-upper" style={{ marginBottom:10 }}>Avatar color (fallback)</div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:8, justifyContent:"center" }}>
                  {AVATAR_COLORS.map((c) => (
                    <div key={c} onClick={() => setForm({ ...form, avatarColor: c })} style={{
                      width:26, height:26, borderRadius:"50%", background:c, cursor:"pointer",
                      border: form.avatarColor===c ? "2.5px solid var(--text-primary)" : "2px solid transparent",
                      boxShadow: form.avatarColor===c ? `0 0 0 2px ${c}` : "none",
                      transition:"all 0.15s",
                    }} />
                  ))}
                </div>
              </div>
            </div>

            {/* Right Personal Form */}
            <form onSubmit={saveProfile}>
              {msg.text && <div className={`alert alert-${msg.type}`} style={{ marginBottom:16 }}>{msg.text}</div>}

              <div className="card" style={{ marginBottom:16 }}>
                <div className="pj-section-title">
                  <span className="material-symbols-outlined">person</span>
                  Personal Information
                </div>
                <div className="form-stack">
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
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
                    <textarea className="form-textarea" name="about" placeholder="Write a short bio…" value={form.about} onChange={handle} style={{ minHeight:90 }} />
                  </div>
                  {user?.role === "candidate" && (
                    <div className="form-group">
                      <label className="form-label">Skills</label>
                      <input className="form-input" name="skills" placeholder="Python, React, MongoDB  (comma-separated)" value={form.skills} onChange={handle} />
                    </div>
                  )}
                </div>
              </div>

              <div className="card" style={{ marginBottom:20 }}>
                <div className="pj-section-title">
                  <span className="material-symbols-outlined">lock</span>
                  Change Password
                </div>
                <div style={{ fontSize:13, color:"var(--text-secondary)", marginBottom:16 }}>Leave blank to keep current password</div>
                <div className="form-stack">
                  <div className="form-group">
                    <label className="form-label">Current password</label>
                    <input className="form-input" type="password" name="currentPassword" placeholder="Your current password" value={form.currentPassword} onChange={handle} />
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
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

              <div style={{ display:"flex", justifyContent:"flex-end" }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <><span className="spinner" /> Saving…</> : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ══════════════════════════════════════
            TAB 2 Company Profile (recruiter)
            ══════════════════════════════════════ */}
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

                    {/* ── Company Logo ── */}
                    <div className="form-group">
                      <label className="form-label">Company Logo</label>
                      <div className="img-upload-row">
                        {/* Preview circle */}
                        <div className="img-upload-preview img-upload-preview--circle">
                          {logoUrl
                            ? <img src={logoUrl} alt="Logo" onError={() => setLogoImg(null)} />
                            : <span className="material-symbols-outlined" style={{ fontSize:22, color:"var(--text-muted)" }}>business</span>
                          }
                        </div>
                        <div style={{ flex:1, display:"flex", flexDirection:"column", gap:8 }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setCropModal({ open:true, type:"logo" })}
                            disabled={!!uploadingImg}
                          >
                            {uploadingImg === "logo"
                              ? <><span className="spinner" style={{ width:13, height:13 }} /> Uploading…</>
                              : <><span className="material-symbols-outlined" style={{ fontSize:15 }}>upload</span> Upload logo</>
                            }
                          </button>
                          <div style={{ fontSize:11, color:"var(--text-muted)" }}>
                            PNG or JPG, square recommended. Shown in job cards &amp; map pins.
                          </div>
                          {logoUrl && (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ color:"var(--error)", borderColor:"rgba(244,63,94,0.3)" }}
                              onClick={() => removeImage("logo")}
                              disabled={!!uploadingImg}
                            >
                              {uploadingImg === "logo"
                                ? <><span className="spinner" style={{ width:12, height:12 }} /> Removing…</>
                                : <><span className="material-symbols-outlined" style={{ fontSize:13 }}>delete</span> Remove logo</>
                              }
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ── Company Banner ── */}
                    <div className="form-group">
                      <label className="form-label">Company Banner</label>
                      <div
                        className="img-upload-banner-preview"
                      >
                        {bannerUrl ? (
                          <img
                            src={bannerUrl}
                            alt="Company banner"
                            style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', display:'block', borderRadius:'inherit' }}
                            onError={() => setBannerImg(null)}
                          />
                        ) : (
                          <span className="material-symbols-outlined" style={{ fontSize:32, color:"var(--text-muted)", opacity:0.4 }}>image</span>
                        )}
                        {/* Remove button (top-right when banner exists) */}
                        {bannerUrl && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm img-upload-banner-remove"
                            onClick={() => removeImage("banner")}
                            disabled={!!uploadingImg}
                            title="Remove banner"
                          >
                            {uploadingImg === "banner"
                              ? <span className="spinner" style={{ width:12, height:12 }} />
                              : <><span className="material-symbols-outlined" style={{ fontSize:13 }}>delete</span> Remove</>
                            }
                          </button>
                        )}
                        {/* Upload button (bottom-right always) */}
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm img-upload-banner-btn"
                          onClick={() => setCropModal({ open:true, type:"banner" })}
                          disabled={!!uploadingImg}
                        >
                          {uploadingImg === "banner"
                            ? <><span className="spinner" style={{ width:13, height:13 }} /> Uploading…</>
                            : <><span className="material-symbols-outlined" style={{ fontSize:15 }}>upload</span> {bannerUrl ? "Change banner" : "Upload banner"}</>
                          }
                        </button>
                      </div>
                      <div style={{ fontSize:11, color:"var(--text-muted)", marginTop:6 }}>
                        Wide image shown at the top of your company profile page.
                      </div>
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
                        <option value="">Select sector </option>
                        {SECTORS.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Company Size</label>
                      <select className="form-select" name="companySize" value={companyForm.companySize} onChange={handleCo}>
                        <option value="">Select size </option>
                        {COMPANY_SIZES.map(s => <option key={s} value={s}>{s} employees</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Location (Wilaya)</label>
                      <select className="form-select" name="companyWilaya" value={companyForm.companyWilaya} onChange={handleCo}>
                        <option value="">Select wilaya </option>
                        {WILAYAS.map(w => <option key={w}>{w}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">City / Commune</label>
                      <input className="form-input" name="companyCity" value={companyForm.companyCity} onChange={handleCo}
                        placeholder="e.g. Sétif center, El Eulma…" />
                      {companyForm.companyWilaya && companyForm.companyCity && (
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                          📍 {companyForm.companyCity}, {companyForm.companyWilaya}, Algeria
                        </div>
                      )}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Website</label>
                      <input className="form-input" name="companyWebsite" value={companyForm.companyWebsite} onChange={handleCo}
                        placeholder="https://yourcompany.com" />
                    </div>
                    <div className="form-group" style={{ gridColumn:'1 / -1', marginTop:10 }}>
                      <label className="form-label">Map Pin Location</label>
                      <div style={{ fontSize:12, color:'var(--text-secondary)', marginBottom:8 }}>
                        Click anywhere on the map to accurately place your company's location.
                      </div>
                      <LocationPicker
                        selectedWilaya={companyForm.companyWilaya}
                        coordinates={{
                          lat: companyForm.companyLat ? parseFloat(companyForm.companyLat) : null,
                          lng: companyForm.companyLng ? parseFloat(companyForm.companyLng) : null,
                        }}
                        setCoordinates={(coords) => setCompanyForm({ ...companyForm, companyLat: coords.lat, companyLng: coords.lng })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Preview column */}
              <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                <div className="card" style={{ overflow:'hidden', padding:0 }}>
                  <div style={{ fontSize:12, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', padding:'14px 18px', borderBottom:'1px solid var(--glass-border)', color:'var(--text-muted)' }}>
                    Profile Preview
                  </div>

                  {/* Mini banner */}
                  <div style={{
                    height:80,
                    background: bannerUrl
                      ? `url(${bannerUrl}) center/cover no-repeat`
                      : 'linear-gradient(135deg, rgba(124,58,237,0.4), rgba(236,72,153,0.2))',
                    position:'relative',
                  }}>
                    {/* Logo avatar overlapping banner */}
                    <div style={{
                      position:'absolute', bottom:-22, left:16,
                      width:48, height:48, borderRadius:'50%',
                      border:'3px solid var(--bg-base)',
                      overflow:'hidden',
                      background: logoUrl ? 'transparent' : (user?.avatarColor || '#7c3aed'),
                    }}>
                      {logoUrl
                        ? <img src={logoUrl} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }} onError={() => setLogoImg(null)} />
                        : <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'var(--font-headline)', fontWeight:800, fontSize:14, color:'white' }}>
                            {(companyForm.company || 'Co').slice(0,2).toUpperCase()}
                          </div>
                      }
                    </div>
                  </div>

                  <div style={{ padding:'34px 18px 18px' }}>
                    <div style={{ fontFamily:'var(--font-headline)', fontWeight:700, fontSize:16, display:'flex', alignItems:'center', gap:6 }}>
                      {companyForm.company || 'Company Name'}
                      {user?.isApproved && (
                        <span className="verified-badge" title="Verified Company">
                          <span className="material-symbols-outlined">check</span>
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:3 }}>{companyForm.companySector || 'Industry'}</div>
                    {companyForm.companyAbout && (
                      <p style={{ fontSize:12, color:'var(--text-secondary)', lineHeight:1.65, marginTop:12,
                        overflow:'hidden', display:'-webkit-box', WebkitLineClamp:3, WebkitBoxOrient:'vertical' }}>
                        {companyForm.companyAbout}
                      </p>
                    )}
                    <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginTop:12 }}>
                      {(companyForm.companyCity || companyForm.companyWilaya) && (
                        <span className="jd-meta-chip" style={{ fontSize:10 }}>
                          📍 {companyForm.companyCity ? `${companyForm.companyCity}, ` : ''}{companyForm.companyWilaya}
                        </span>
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

      {/* ── Image Cropper Modals ─────────────────────────────── */}
      <ImageCropperModal
        open={cropModal.open && cropModal.type === "avatar"}
        onClose={() => setCropModal(m => ({ ...m, open:false }))}
        onCrop={handleCropped}
        shape="circle"
        title="Crop your profile photo"
      />
      <ImageCropperModal
        open={cropModal.open && cropModal.type === "logo"}
        onClose={() => setCropModal(m => ({ ...m, open:false }))}
        onCrop={handleCropped}
        shape="circle"
        title="Crop your company logo"
      />
      <ImageCropperModal
        open={cropModal.open && cropModal.type === "banner"}
        onClose={() => setCropModal(m => ({ ...m, open:false }))}
        onCrop={handleCropped}
        shape="rect"
        aspectRatio={2.5}
        title="Crop your company banner"
      />
    </div>
  );
}
