import { useEffect, useRef, useState } from 'react'
import Topnav from '../../components/Topnav'
import api from '../../api/axios'

const API = 'http://localhost:8080'

export default function UploadCV() {
  const [cvs, setCvs] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [msg, setMsg] = useState({ type:'', text:'' })
  const inputRef = useRef()

  const fetchCVs = () => {
    api.get('/cv/mycvs').then(r=>setCvs(r.data)).finally(()=>setLoading(false))
  }
  useEffect(()=>{ fetchCVs() },[])

  const upload = async (file) => {
    if (!file) return
    const allowed = ['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!allowed.includes(file.type)) return setMsg({type:'error',text:'Only PDF and DOCX files are accepted.'})
    setMsg({type:'',text:''})
    setUploading(true)
    const fd = new FormData()
    fd.append('cv', file)
    try {
      await api.post('/cv/upload', fd, { headers:{'Content-Type':'multipart/form-data'} })
      setMsg({type:'success',text:'CV uploaded successfully!'})
      fetchCVs()
    } catch(err) {
      setMsg({type:'error',text:err.response?.data?.message||'Upload failed.'})
    } finally { setUploading(false) }
  }

  const deleteCV = async (id) => {
    if (!confirm('Delete this CV?')) return
    await api.delete(`/cv/${id}`)
    setCvs(cvs.filter(c=>c._id!==id))
  }

  // Preview: opens PDF inline, converts DOCX to HTML view
  const previewCV = (id) => {
    const token = localStorage.getItem('token')
    window.open(`${API}/api/cv/preview/${id}?token=${token}`, '_blank')
  }

  // Download: always downloads the original file
  const downloadCV = (id, fileName) => {
    const token = localStorage.getItem('token')
    const a = document.createElement('a')
    a.href = `${API}/api/cv/file/${id}?token=${token}`
    a.download = fileName
    a.click()
  }

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">
        <div className="page-header">
          <h1>My CVs</h1>
          <p>Upload and manage your curriculum vitae files</p>
        </div>

        {msg.text && <div className={`alert alert-${msg.type}`} style={{marginBottom:24}}>{msg.text}</div>}

        <div
          className={`upload-zone ${dragging?'dragging':''}`}
          onClick={()=>inputRef.current.click()}
          onDragOver={e=>{e.preventDefault();setDragging(true)}}
          onDragLeave={()=>setDragging(false)}
          onDrop={e=>{e.preventDefault();setDragging(false);upload(e.dataTransfer.files[0])}}
          style={{marginBottom:32}}
        >
          <span className="upload-zone-icon material-symbols-outlined" style={{fontSize:40}}>
            {uploading ? '' : 'upload_file'}
          </span>
          {uploading && <div style={{marginBottom:8}}><span className="spinner" style={{width:32,height:32}}/></div>}
          <div className="upload-zone-title">{uploading?'Uploading…':'Drop your CV here or click to browse'}</div>
          <div className="upload-zone-sub">Supports PDF and DOCX</div>
          <input ref={inputRef} type="file" accept=".pdf,.docx" style={{display:'none'}} onChange={e=>upload(e.target.files[0])} />
        </div>

        <h3 style={{fontFamily:'var(--font-headline)',marginBottom:14,fontSize:16,color:'var(--text-primary)',fontWeight:700}}>
          Uploaded CVs
        </h3>

        {loading ? (
          <div className="empty-state"><div className="spinner" style={{width:24,height:24}}/></div>
        ) : cvs.length===0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📂</div>
            <div className="empty-state-title">No CVs uploaded yet</div>
            <div className="empty-state-sub">Upload your first CV to start applying to jobs</div>
          </div>
        ) : (
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            {cvs.map(cv=>{
              const isPdf = cv.fileName.toLowerCase().endsWith('.pdf')
              return (
                <div key={cv._id} className="card"
                  style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'16px 20px'}}>
                  <div className="flex-center gap-12">
                    <span className="material-symbols-outlined" style={{fontSize:26,color:isPdf?'var(--error)':'var(--accent)'}}>
                      {isPdf ? 'picture_as_pdf' : 'description'}
                    </span>
                    <div>
                      <div style={{fontWeight:600,fontSize:14,color:'var(--text-primary)'}}>{cv.fileName}</div>
                      <div style={{fontSize:12,color:'var(--text-secondary)',marginTop:2}}>
                        Uploaded {new Date(cv.uploadedAt).toLocaleDateString()}
                        {' · '}<span style={{fontWeight:600,color:'var(--accent)'}}>{isPdf?'PDF':'DOCX'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-8">
                    {/* View — PDF opens inline, DOCX renders as HTML */}
                    <button className="btn btn-ghost btn-sm" onClick={()=>previewCV(cv._id)}>
                      <span className="material-symbols-outlined" style={{fontSize:14}}>visibility</span>
                      View
                    </button>
                    {/* Download — always downloads original */}
                    <button className="btn btn-ghost btn-sm" onClick={()=>downloadCV(cv._id, cv.fileName)}>
                      <span className="material-symbols-outlined" style={{fontSize:14}}>download</span>
                      Download
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={()=>deleteCV(cv._id)}>
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
