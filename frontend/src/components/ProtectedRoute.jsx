import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ role }) {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />
  // If role is specified, enforce it — otherwise any logged-in user can access
  if (role && user.role !== role) return <Navigate to="/" replace />

  return <Outlet />
}
