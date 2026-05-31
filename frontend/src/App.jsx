import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { useAuth } from './context/AuthContext'

// Public
import Landing   from './pages/Landing'
import Login     from './pages/Login'
import Register  from './pages/Register'

// Shared
import Profile   from './pages/Profile'

// Candidate
import CandidateDashboard from './pages/candidate/CandidateDashboard'
import BrowseJobs         from './pages/candidate/BrowseJobs'
import JobMapPage         from './pages/candidate/JobMapPage'
import JobDetail          from './pages/candidate/JobDetail'
import SavedJobs          from './pages/candidate/SavedJobs'
import MyApplications     from './pages/candidate/MyApplications'
import UploadCV           from './pages/candidate/UploadCV'
import CVBuilder          from './pages/candidate/CVBuilder'
import CVAnalysis         from './pages/candidate/CVAnalysis'
import Courses            from './pages/candidate/Courses'

// Recruiter
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard'
import MyJobs             from './pages/recruiter/MyJobs'
import PostJob            from './pages/recruiter/PostJob'
import JobApplicants      from './pages/recruiter/JobApplicants'

// Company
import CompanyProfile     from './pages/company/CompanyProfile'

// Admin
import AdminOverview   from './pages/admin/AdminOverview'
import AdminUsers      from './pages/admin/AdminUsers'
import AdminApprovals  from './pages/admin/AdminApprovals'
import AdminCourses    from './pages/admin/AdminCourses'

function ProtectedRoute({ children, role }) {
  const { user, token } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  if (role && user?.role !== role) return <Navigate to="/" replace />
  return children
}

function AdminRoute({ children }) {
  const { user, token } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  if (user?.role !== 'admin') return <Navigate to="/" replace />
  return children
}

function HomeRedirect() {
  const { user, token } = useAuth()
  if (!token) return <Landing />
  if (user?.role === 'admin')     return <Navigate to="/admin" replace />
  if (user?.role === 'recruiter') return <Navigate to="/recruiter-dashboard" replace />
  return <Navigate to="/dashboard" replace />
}

export default function App() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'dummy-client-id'
  return (
    <GoogleOAuthProvider clientId={clientId}>
      <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/"         element={<HomeRedirect />} />
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Shared */}
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

        {/* Company profile accessible to any authenticated user */}
        <Route path="/company/:userId" element={<ProtectedRoute><CompanyProfile /></ProtectedRoute>} />

        {/* ── Candidate ── */}
        <Route path="/dashboard"    element={<ProtectedRoute role="candidate"><CandidateDashboard /></ProtectedRoute>} />
        <Route path="/jobs"         element={<ProtectedRoute role="candidate"><BrowseJobs /></ProtectedRoute>} />
        <Route path="/jobs/map"     element={<ProtectedRoute role="candidate"><JobMapPage /></ProtectedRoute>} />
        <Route path="/jobs/:id"     element={<ProtectedRoute role="candidate"><JobDetail /></ProtectedRoute>} />
        <Route path="/saved-jobs"   element={<ProtectedRoute role="candidate"><SavedJobs /></ProtectedRoute>} />
        <Route path="/applications" element={<ProtectedRoute role="candidate"><MyApplications /></ProtectedRoute>} />
        <Route path="/upload-cv"    element={<ProtectedRoute role="candidate"><UploadCV /></ProtectedRoute>} />
        <Route path="/cv-builder"   element={<ProtectedRoute role="candidate"><CVBuilder /></ProtectedRoute>} />
        <Route path="/cv-analysis"  element={<ProtectedRoute role="candidate"><CVAnalysis /></ProtectedRoute>} />
        <Route path="/courses"      element={<ProtectedRoute role="candidate"><Courses /></ProtectedRoute>} />

        {/* ── Recruiter ── */}
        <Route path="/recruiter-dashboard" element={<ProtectedRoute role="recruiter"><RecruiterDashboard /></ProtectedRoute>} />
        <Route path="/my-jobs"             element={<ProtectedRoute role="recruiter"><MyJobs /></ProtectedRoute>} />
        <Route path="/post-job"            element={<ProtectedRoute role="recruiter"><PostJob /></ProtectedRoute>} />
        <Route path="/applicants/:jobId"   element={<ProtectedRoute role="recruiter"><JobApplicants /></ProtectedRoute>} />

        {/* ── Admin ── */}
        <Route path="/admin"          element={<AdminRoute><AdminOverview  /></AdminRoute>} />
        <Route path="/admin/users"    element={<AdminRoute><AdminUsers     /></AdminRoute>} />
        <Route path="/admin/approve"  element={<AdminRoute><AdminApprovals /></AdminRoute>} />
        <Route path="/admin/courses"  element={<AdminRoute><AdminCourses   /></AdminRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
    </GoogleOAuthProvider>
  )
}
