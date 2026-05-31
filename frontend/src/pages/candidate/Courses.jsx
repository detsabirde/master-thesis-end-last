import { useState, useEffect } from 'react'
import Topnav from '../../components/Topnav'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

const COURSE_DB = {
  "react":        [{ title:"React - The Complete Guide 2024",   platform:"udemy",        url:"https://www.udemy.com/course/react-the-complete-guide-incl-redux/",                       desc:"Hooks, Redux, React Router, Next.js the most complete React course" },
                   { title:"Full Stack Open",                   platform:"freecodecamp",  url:"https://fullstackopen.com",                                                               desc:"Free university-level React+Node.js course by University of Helsinki" }],
  "node.js":      [{ title:"The Complete Node.js Developer",    platform:"udemy",        url:"https://www.udemy.com/course/the-complete-nodejs-developer-course-2/",                    desc:"REST APIs, authentication, MongoDB, real-time with Socket.io" },
                   { title:"Node.js Crash Course",              platform:"youtube",      url:"https://www.youtube.com/watch?v=fBNz5xF-Kx4",                                           desc:"Free 1.5hr crash course by Traversy Media" }],
  "python":       [{ title:"Python Bootcamp 2024",              platform:"udemy",        url:"https://www.udemy.com/course/complete-python-bootcamp/",                                  desc:"From basics to advanced Python in one course" },
                   { title:"Python for Everybody",              platform:"coursera",     url:"https://www.coursera.org/specializations/python",                                         desc:"University of Michigan specialization, free audit available" }],
  "machine learning": [{ title:"Machine Learning Specialization", platform:"coursera",  url:"https://www.coursera.org/specializations/machine-learning-introduction",                  desc:"Andrew Ng's legendary ML course industry standard" },
                        { title:"Fast.ai Practical Deep Learning", platform:"youtube",   url:"https://course.fast.ai",                                                                  desc:"Free top-down approach to deep learning very practical" }],
  "docker":       [{ title:"Docker & Kubernetes: The Practical Guide", platform:"udemy", url:"https://www.udemy.com/course/docker-kubernetes-the-practical-guide/",                    desc:"Complete container orchestration course" }],
  "mongodb":      [{ title:"MongoDB University (Free)",         platform:"freecodecamp", url:"https://learn.mongodb.com",                                                               desc:"Official MongoDB courses completely free, with certificates" }],
  "typescript":   [{ title:"Understanding TypeScript",          platform:"udemy",        url:"https://www.udemy.com/course/understanding-typescript/",                                  desc:"From basics to advanced TypeScript patterns" }],
  "sql":          [{ title:"SQL for Data Science",              platform:"coursera",     url:"https://www.coursera.org/learn/sql-for-data-science",                                    desc:"Free audit, practical SQL for analysts" },
                   { title:"SQLBolt Interactive Tutorial",      platform:"freecodecamp", url:"https://sqlbolt.com",                                                                     desc:"Free interactive SQL lessons in the browser" }],
  "aws":          [{ title:"AWS Certified Cloud Practitioner",  platform:"udemy",        url:"https://www.udemy.com/course/aws-certified-cloud-practitioner-new/",                     desc:"Best-selling AWS certification prep course" }],
  "git":          [{ title:"Git Complete Course",               platform:"udemy",        url:"https://www.udemy.com/course/git-complete/",                                             desc:"Everything about Git and GitHub" },
                   { title:"Learn Git Branching (Interactive)", platform:"freecodecamp", url:"https://learngitbranching.js.org",                                                        desc:"Free interactive visual Git tutorial" }],
  "javascript":   [{ title:"The Complete JavaScript Course",    platform:"udemy",        url:"https://www.udemy.com/course/the-complete-javascript-course/",                           desc:"Modern JS from basics to expert level" },
                   { title:"JavaScript30",                      platform:"youtube",      url:"https://javascript30.com",                                                                desc:"30 free JS projects in 30 days by Wes Bos" }],
  "vue":          [{ title:"Vue - The Complete Guide",          platform:"udemy",        url:"https://www.udemy.com/course/vuejs-2-the-complete-guide/",                               desc:"Vue 3, Vuex, Vue Router by Maximilian Schwarzmüller" }],
  "django":       [{ title:"Django for Beginners & Pros",       platform:"udemy",        url:"https://www.udemy.com/course/python-and-django-full-stack-web-developer-bootcamp/",      desc:"Full stack Python web development with Django" }],
  "kubernetes":   [{ title:"Kubernetes for Absolute Beginners", platform:"udemy",        url:"https://www.udemy.com/course/learn-kubernetes/",                                         desc:"KodeKloud's hands-on Kubernetes course" }],
  "linux":        [{ title:"Linux Command Line Bootcamp",       platform:"udemy",        url:"https://www.udemy.com/course/the-linux-command-line-bootcamp/",                          desc:"Complete Linux fundamentals for developers" }],
  "java":         [{ title:"Java Programming Masterclass",      platform:"udemy",        url:"https://www.udemy.com/course/java-the-complete-java-developer-course/",                  desc:"Most comprehensive Java course on Udemy" }],
  "swift":        [{ title:"iOS & Swift - The Complete Bootcamp", platform:"udemy",       url:"https://www.udemy.com/course/ios-13-app-development-bootcamp/",                         desc:"Angela Yu's complete iOS development course" }],
  "kotlin":       [{ title:"Android Development with Kotlin",  platform:"udemy",         url:"https://www.udemy.com/course/the-complete-android-kotlin-developer-course/",             desc:"Build Android apps with Kotlin from scratch" }],
  "data science": [{ title:"Data Science Specialization",      platform:"coursera",      url:"https://www.coursera.org/specializations/jhu-data-science",                              desc:"Johns Hopkins 10-course specialization" }],
  "nlp":          [{ title:"Natural Language Processing Specialization", platform:"coursera", url:"https://www.coursera.org/specializations/natural-language-processing",               desc:"DeepLearning.AI NLP specialization by Andrew Ng" }],
  "default":      [{ title:"CS50: Introduction to Computer Science", platform:"mit",    url:"https://cs50.harvard.edu/x",                                                              desc:"Harvard's legendary free intro to programming best starting point" },
                   { title:"The Odin Project",                 platform:"freecodecamp",  url:"https://www.theodinproject.com",                                                          desc:"Free full-stack web development curriculum" },
                   { title:"freeCodeCamp",                     platform:"freecodecamp",  url:"https://www.freecodecamp.org",                                                            desc:"Free certifications in web dev, data science, and more" }],
}

function getCourses(skills) {
  if (!skills || skills.length === 0) return COURSE_DB.default
  const courses = []
  const seen = new Set()
  for (const skill of skills) {
    const key = Object.keys(COURSE_DB).find(k => skill.toLowerCase().includes(k) || k.includes(skill.toLowerCase()))
    if (key && COURSE_DB[key]) {
      for (const c of COURSE_DB[key]) {
        if (!seen.has(c.url)) { seen.add(c.url); courses.push({ ...c, skill }) }
      }
    }
  }
  return courses.length > 0 ? courses : COURSE_DB.default
}

export default function Courses() {
  const { user } = useAuth()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(false)
  const [aiSuggestions, setAiSuggestions] = useState('')
  const [gettingAI, setGettingAI]         = useState(false)

  useEffect(() => {
    // Skill-based courses from built-in DB
    const skillCourses = getCourses(user?.skills || [])
    
    // Admin-added custom courses from localStorage
    let adminCourses = []
    try {
      const raw = localStorage.getItem('admin_custom_courses')
      if (raw) adminCourses = JSON.parse(raw)
    } catch {}

    // Featured admin courses first, then skill-based
    const featured = adminCourses.filter(c => c.featured)
    const regular  = adminCourses.filter(c => !c.featured)
    setCourses([...featured, ...skillCourses, ...regular])
  }, [user])

  const getAISuggestions = async () => {
    if (!user?.skills?.length) return
    setGettingAI(true); setAiSuggestions('')
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 800,
          messages: [{
            role: 'user',
            content: `I am a developer with these skills: ${user.skills.join(', ')}.

Suggest 5 specific skills I should learn next to advance my career, with a one-sentence reason for each.
Then suggest 3 specific free or affordable online courses for my current skill level.
Be concise and practical.`
          }]
        })
      })
      const data = await res.json()
      setAiSuggestions(data.content?.[0]?.text || '')
    } catch { setAiSuggestions('Could not get AI suggestions.') }
    finally { setGettingAI(false) }
  }

  return (
    <div className="app-layout">
      <Topnav />
      <main className="main-content">
        <div className="feature-hero">
          <div style={{fontSize:11,letterSpacing:'0.1em',color:'rgba(255,255,255,0.6)',marginBottom:6,textTransform:'uppercase',fontWeight:700}}>Learning Path</div>
          <h1 style={{fontSize:26,fontWeight:800,color:'white',letterSpacing:'-0.03em',marginBottom:8}}>Suggested Courses</h1>
          <p style={{color:'rgba(255,255,255,0.75)',fontSize:14}}>
            Based on your skills: {user?.skills?.join(', ') || 'Add skills to your profile to get personalised recommendations'}
          </p>
        </div>

        {/* AI roadmap */}
        {user?.skills?.length > 0 && (
          <div className="card" style={{marginBottom:24}}>
            <div className="flex-between" style={{marginBottom:12}}>
              <div style={{fontFamily:'var(--font-headline)',fontWeight:700,color:'var(--text-primary)'}}>🤖 AI Career Roadmap</div>
              <button className="btn btn-primary btn-sm" onClick={getAISuggestions} disabled={gettingAI}>
                {gettingAI ? <><span className="spinner"/> Thinking<span className="thinking-dots"/></> : '✨ Get AI Suggestions'}
              </button>
            </div>
            {aiSuggestions && <div className="ai-response-box" style={{marginTop:8}}>{aiSuggestions}</div>}
            {!aiSuggestions && !gettingAI && (
              <p style={{fontSize:13,color:'var(--text-secondary)'}}>Click to get a personalized AI-generated career development roadmap based on your current skills.</p>
            )}
          </div>
        )}

        {/* Course cards */}
        <div className="label-upper" style={{marginBottom:14}}>
          {user?.skills?.length > 0 ? 'Courses matching your skills' : 'Popular learning resources'}
        </div>

        <div className="card-grid card-grid-3">
          {courses.map((course, i) => (
            <a key={i} href={course.url} target="_blank" rel="noopener noreferrer" className="course-card">
              <div className="flex-between">
                <span className={`course-platform ${course.platform}`}>{course.platform}</span>
                {course.skill && <span className="skill-tag" style={{fontSize:10}}>{course.skill}</span>}
              </div>
              <div style={{fontFamily:'var(--font-headline)',fontWeight:700,fontSize:14,color:'var(--text-primary)',lineHeight:1.3}}>{course.title}</div>
              <div style={{fontSize:12,color:'var(--text-secondary)',lineHeight:1.6,flex:1}}>{course.desc}</div>
              <div className="flex-center gap-6" style={{color:'var(--accent)',fontSize:12,fontWeight:600}}>
                <span>Open course</span>
                <span className="material-symbols-outlined" style={{fontSize:14}}>open_in_new</span>
              </div>
            </a>
          ))}
        </div>
      </main>
    </div>
  )
}
