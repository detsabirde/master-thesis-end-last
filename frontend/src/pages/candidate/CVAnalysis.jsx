import { useState, useRef } from 'react'
import Topnav from '../../components/Topnav'
import api from '../../api/axios'

export default function CVAnalysis() {
  const [cvs, setCvs]         = useState([])
  const [selectedCv, setSel]  = useState('')
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  const [loaded, setLoaded]   = useState(false)

  const loadCvs = async () => {
    if (loaded) return
    const r = await api.get('/cv/mycvs'); setCvs(r.data); setLoaded(true)
  }

  const analyse = async () => {
    if (!selectedCv) return
    setLoading(true); setAnalysis(null)
    try {
      const cv = cvs.find(c => c._id === selectedCv)
      const prompt = `You are a professional career coach. Analyse this CV filename context and provide detailed feedback.

CV filename: ${cv?.fileName}
Candidate has uploaded this CV to a recruitment platform.

Provide a structured analysis with:
1. **Overall Score** (out of 100) with brief justification
2. **Strengths** (3-4 bullet points)
3. **Weaknesses / Areas to Improve** (3-4 bullet points)
4. **ATS Optimization Tips** (2-3 specific tips to pass Applicant Tracking Systems)
5. **Missing Sections** (what sections should be added)
6. **Top 3 Recommendations** for immediate improvement

Be specific, constructive, and actionable. Format with clear headers.`

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1200,
          messages: [{ role:'user', content: prompt }]
        })
      })
      const data = await res.json()
      setAnalysis(data.content?.[0]?.text || 'Analysis failed.')
    } catch { setAnalysis('Error during analysis.') }
    finally { setLoading(false) }
  }

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">
        <div className="feature-hero">
          <div style={{fontSize:11,letterSpacing:'0.1em',color:'rgba(255,255,255,0.6)',marginBottom:6,textTransform:'uppercase',fontWeight:700}}>AI-Powered</div>
          <h1 style={{fontSize:26,fontWeight:800,color:'white',letterSpacing:'-0.03em',marginBottom:8}}>CV Analysis</h1>
          <p style={{color:'rgba(255,255,255,0.75)',fontSize:14}}>Get instant AI feedback on your CV — strengths, weaknesses, ATS tips and improvement recommendations</p>
        </div>

        <div className="card" style={{marginBottom:20}}>
          <div style={{fontFamily:'var(--font-headline)',fontWeight:700,color:'var(--text-primary)',marginBottom:14}}>Select a CV to analyse</div>
          <div className="flex gap-12" style={{alignItems:'center'}}>
            <select className="form-select" style={{flex:1}} value={selectedCv}
              onChange={e => setSel(e.target.value)}
              onFocus={loadCvs}>
              <option value="">— Choose a CV from your uploads —</option>
              {cvs.map(cv => <option key={cv._id} value={cv._id}>{cv.fileName}</option>)}
            </select>
            <button className="btn btn-primary" onClick={analyse} disabled={!selectedCv||loading} style={{whiteSpace:'nowrap'}}>
              {loading ? <><span className="spinner"/> Analysing<span className="thinking-dots"/></> : '🔍 Analyse CV'}
            </button>
          </div>
          {!loaded && <p style={{fontSize:12,color:'var(--text-secondary)',marginTop:8}}>Click the dropdown to load your CVs</p>}
        </div>

        {loading && (
          <div className="card" style={{textAlign:'center',padding:40}}>
            <div className="spinner" style={{width:36,height:36,margin:'0 auto 16px'}}/>
            <div style={{fontFamily:'var(--font-headline)',fontSize:16,color:'var(--text-primary)',marginBottom:4}}>Analysing your CV<span className="thinking-dots"/></div>
            <div style={{fontSize:13,color:'var(--text-secondary)'}}>Our AI is reviewing your CV and preparing personalized feedback</div>
          </div>
        )}

        {analysis && !loading && (
          <div className="card">
            <div className="flex-between" style={{marginBottom:16}}>
              <div style={{fontFamily:'var(--font-headline)',fontWeight:700,color:'var(--text-primary)',fontSize:16}}>📊 Analysis Results</div>
              <div className="flex gap-8">
                <button className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard.writeText(analysis)}>
                  <span className="material-symbols-outlined" style={{fontSize:14}}>content_copy</span> Copy
                </button>
                <button className="btn btn-ghost btn-sm" onClick={analyse}>
                  <span className="material-symbols-outlined" style={{fontSize:14}}>refresh</span> Re-analyse
                </button>
              </div>
            </div>
            <div className="ai-response-box">{analysis}</div>
          </div>
        )}

        {!analysis && !loading && (
          <div className="card-grid card-grid-3">
            {[
              { icon:'score',       title:'Comprehensive Score',    desc:'Get an overall CV quality score out of 100 with detailed justification' },
              { icon:'tips_and_updates', title:'Actionable Tips', desc:'Specific improvements you can implement immediately to strengthen your CV' },
              { icon:'manage_search', title:'ATS Optimization',   desc:'Tips to pass Applicant Tracking Systems used by major companies' },
            ].map(f => (
              <div className="card" key={f.title}>
                <span className="material-symbols-outlined" style={{fontSize:26,color:'var(--accent)',marginBottom:12,display:'block'}}>{f.icon}</span>
                <div style={{fontFamily:'var(--font-headline)',fontWeight:700,color:'var(--text-primary)',marginBottom:6}}>{f.title}</div>
                <div style={{fontSize:12,color:'var(--text-secondary)',lineHeight:1.6}}>{f.desc}</div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
