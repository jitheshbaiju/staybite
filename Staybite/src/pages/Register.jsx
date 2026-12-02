import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [role, setRole] = useState(() => {
    const roleParam = searchParams.get('role')
    return roleParam && ['Customer', 'Home Cook', 'Property Owner'].includes(roleParam)
      ? roleParam
      : 'Customer'
  })
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!name.trim()) {
      setError('Please provide your full name.')
      return
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please provide a valid email address.')
      return
    }
    if (!phone.trim() || phone.length < 8) {
      setError('Please enter a valid phone number.')
      return
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please recheck.')
      return
    }

    setSubmitting(true)
    try {
      const newUser = await register({ name, email, phone, password, role })
      setSuccess(`Account created for ${newUser.name} as ${newUser.role}! Redirecting...`)
      setTimeout(() => {
        if (newUser.role === 'Home Cook') navigate('/cook-dashboard')
        else if (newUser.role === 'Property Owner') navigate('/owner-dashboard')
        else navigate('/dashboard')
      }, 500)
    } catch (err) {
      setError(err.message || 'Registration failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page-container">
      <div className="auth-card register-card-wide">
        {/* Header */}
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
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="8.5" cy="7" r="4"></circle>
              <line x1="20" y1="8" x2="20" y2="14"></line>
              <line x1="23" y1="11" x2="17" y2="11"></line>
            </svg>
          </div>
          <h2 className="auth-title">Create Your StayBite Account</h2>
          <p className="auth-subtitle">Join our community for affordable stays and homemade food</p>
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

        {/* Form Fields */}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-grid-2col">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Rahul Verma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                className="form-control"
                placeholder="e.g. +91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Role Selector under Name and Phone Number */}
          <div className="form-group role-selection-group">
            <label className="form-label mb-2">Select Your Role</label>
            <div className="role-selector-pills">
              <button
                type="button"
                className={`role-pill-btn ${role === 'Customer' ? 'active' : ''}`}
                onClick={() => setRole('Customer')}
              >
                Customer / Student
              </button>
              <button
                type="button"
                className={`role-pill-btn ${role === 'Home Cook' ? 'active' : ''}`}
                onClick={() => setRole('Home Cook')}
              >
                Home Cook
              </button>
              <button
                type="button"
                className={`role-pill-btn ${role === 'Property Owner' ? 'active' : ''}`}
                onClick={() => setRole('Property Owner')}
              >
                Property Owner
              </button>
            </div>
            <p className="role-explanation">
              {role === 'Customer' && 'Find verified accommodations & order delicious home-cooked meals.'}
              {role === 'Home Cook' && 'List homemade meals, manage orders, and earn from your home kitchen.'}
              {role === 'Property Owner' && 'List rooms, PGs, and apartments with zero agent brokerage.'}
            </p>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder="e.g. rahul@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-grid-2col">
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full btn-lg mt-2" disabled={submitting}>
            {submitting ? 'Creating account...' : `Register as ${role}`}
          </button>
        </form>

        <div className="auth-footer-text">
          <span>Already registered with StayBite? </span>
          <Link to="/login" className="auth-accent-link">
            Log in here
          </Link>
        </div>
      </div>
    </div>
  )
}
