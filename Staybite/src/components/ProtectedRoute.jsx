import { Navigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, allowedRoles }) {
  const { currentUser, isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    // Redirect to login preserving destination
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // If specific roles are required
  if (allowedRoles && allowedRoles.length > 0) {
    if (!allowedRoles.includes(currentUser.role)) {
      return (
        <div className="unauthorized-container">
          <div className="unauthorized-card">
            <div className="unauthorized-icon">
              <svg width="48" height="48" fill="none" stroke="#DC2626" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
              </svg>
            </div>
            <h2>Access Restricted</h2>
            <p>
              This portal is strictly for <strong>{allowedRoles.join(' or ')}</strong> roles.
            </p>
            <p className="user-curr-role-info">
              You are currently logged in as a <strong>{currentUser.role}</strong> ({currentUser.name}).
            </p>
            <div className="unauthorized-actions">
              <NavigateToDashboard role={currentUser.role} />
            </div>
          </div>
        </div>
      )
    }
  }

  return children
}

function NavigateToDashboard({ role }) {
  let target = '/dashboard'
  let label = 'Go to My Dashboard'
  if (role === 'Home Cook') {
    target = '/cook-dashboard'
    label = 'Go to Home Cook Dashboard'
  } else if (role === 'Property Owner') {
    target = '/owner-dashboard'
    label = 'Go to Property Owner Dashboard'
  } else if (role === 'Admin') {
    target = '/admin-dashboard'
    label = 'Go to Admin Dashboard'
  }

  return (
    <Link to={target} className="btn btn-primary">
      {label}
    </Link>
  )
}
