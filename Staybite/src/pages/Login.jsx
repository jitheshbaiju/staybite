import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [role, setRole] = useState('Customer')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForgotModal, setShowForgotModal] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotMsg, setForgotMsg] = useState('')

  const from = location.state?.from?.pathname || null

  const handleRoleChange = (newRole) => {
    setRole(newRole)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!email.trim()) {
      setError('Please enter your email or username.')
      return
    }
    if (!password) {
      setError('Please enter your password.')
      return
    }

    setSubmitting(true)
    try {
      const user = await login({ email, password, role })
      setSuccess(`Welcome back, ${user.name}! Redirecting...`)
      setTimeout(() => {
        if (from) {
          navigate(from)
        } else if (user.role === 'Home Cook') {
          navigate('/cook-dashboard')
        } else if (user.role === 'Property Owner') {
          navigate('/owner-dashboard')
        } else if (user.role === 'Admin') {
          navigate('/admin-dashboard')
        } else {
          navigate('/dashboard')
        }
      }, 450)
    } catch (err) {
      setError(err.message || 'Login failed. Please verify credentials.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleForgotSubmit = (e) => {
    e.preventDefault()
    if (!forgotEmail.trim()) {
      setForgotMsg('Please enter your registered email address.')
      return
    }
    setForgotMsg(
      `If an account exists for ${forgotEmail.trim()}, please contact support@staybite.in or your platform administrator to reset your password.`
    )
  }

  return (
    <div className="auth-page-container">
      <div className="auth-card">
        {/* Auth Header */}
        <div className="auth-header text-center">
          <div className="brand-logo-badge mx-auto mb-2">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 10.5L12 3L21 10.5V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V10.5Z" />
              <path d="M9 15V18" />
              <path d="M15 15V18" />
              <path d="M12 13V18" />
            </svg>
          </div>
          <h2 className="auth-title">Welcome to StayBite</h2>
          <p className="auth-subtitle">Login to access your stays, orders, and services</p>
        </div>

        {/* Role Selector Tabs */}
        <div className="role-selector-pills">
          {['Customer', 'Home Cook', 'Property Owner', 'Admin'].map((r) => (
            <button
              key={r}
              type="button"
              className={`role-pill-btn ${role === r ? 'active' : ''}`}
              onClick={() => handleRoleChange(r)}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Error / Success Notifications */}
        {error && (
          <div className="alert-box alert-error">
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert-box alert-success">
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <span>{success}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label" htmlFor="email-input">
              Email Address
            </label>
            <input
              id="email-input"
              type="text"
              className="form-control"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <div className="form-label-row">
              <label className="form-label" htmlFor="password-input">
                Password
              </label>
              <button
                type="button"
                className="link-btn-text"
                onClick={() => {
                  setForgotEmail(email)
                  setShowForgotModal(true)
                }}
              >
                Forgot password?
              </button>
            </div>
            <div className="password-input-wrapper">
              <input
                id="password-input"
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full btn-lg" disabled={submitting}>
            {submitting ? 'Signing in...' : `Login as ${role}`}
          </button>
        </form>

        {/* Footer Link to Register */}
        <div className="auth-footer-text">
          <span>Don't have an account yet? </span>
          <Link to="/register" className="auth-accent-link">
            Register now
          </Link>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="modal-overlay">
          <div className="modal-dialog">
            <div className="modal-header">
              <h3 className="modal-title">Reset Your Password</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => {
                  setShowForgotModal(false)
                  setForgotMsg('')
                }}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleForgotSubmit} className="modal-body">
              <p className="modal-text">
                Enter your registered email address to request account password recovery assistance.
              </p>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="Enter email"
                  required
                />
              </div>
              {forgotMsg && <p className="alert-box alert-info mt-2">{forgotMsg}</p>}
              <div className="modal-actions mt-3">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setShowForgotModal(false)
                    setForgotMsg('')
                  }}
                >
                  Close
                </button>
                <button type="submit" className="btn btn-primary">
                  Request Reset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
