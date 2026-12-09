import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import EmptyState from '../components/EmptyState'

function getLocalDateString() {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${today.getFullYear()}-${month}-${day}`
}

export default function StayBooking() {
  const { id } = useParams()
  const { stays, stayCart, removeStayFromCart, createStayBooking, hasActiveStayBooking } = useApp()
  const { currentUser } = useAuth()
  const navigate = useNavigate()

  const stay = stays.find((s) => s.id === id)
  const hasExistingBooking = hasActiveStayBooking(id)

  const [customerName, setCustomerName] = useState(currentUser?.name || '')
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '')
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '')
  const [checkInDate, setCheckInDate] = useState('')
  const [duration, setDuration] = useState('6 Months')
  const [occupants, setOccupants] = useState(1)
  const [specialRequests, setSpecialRequests] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [submittedBooking, setSubmittedBooking] = useState(null)

  if (!stay) {
    return (
      <div className="page-container py-8">
        <EmptyState
          title="Property Not Found"
          description="Cannot book an unlisted or missing accommodation."
          actionText="Browse Stays"
          actionLink="/accommodation"
        />
      </div>
    )
  }

  if (stayCart.some((item) => item.stayId === id)) {
    return (
      <div className="page-container py-8">
        <EmptyState
          title="Stay Is in Your Cart"
          description="Remove this stay from your cart before booking it."
          actionText="Browse Stays"
          actionLink="/accommodation"
        />
        <div className="text-center mt-3">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => removeStayFromCart(id)}
          >
            Remove from Cart to Book
          </button>
        </div>
      </div>
    )
  }

  if (hasExistingBooking) {
    return (
      <div className="page-container py-8">
        <EmptyState
          title="Stay Already Booked"
          description="You already have an active booking for this accommodation. Cancel it before booking this stay again."
          actionText="Browse Stays"
          actionLink="/accommodation"
        />
        <div className="text-center mt-3">
          <Link to="/my-bookings-orders" className="btn btn-outline">
            View My Bookings
          </Link>
        </div>
      </div>
    )
  }

  const monthlyRent = stay.rent
  const securityDeposit = stay.deposit || stay.rent * 2

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!customerName.trim()) {
      setError('Please provide your full name.')
      return
    }
    if (!customerPhone.trim()) {
      setError('Please provide your contact phone number.')
      return
    }
    if (!checkInDate) {
      setError('Please choose your expected check-in date.')
      return
    }
    if (checkInDate < getLocalDateString()) {
      setError('Check-in date cannot be in the past.')
      return
    }

    setSubmitting(true)
    try {
      const booking = await createStayBooking({
        stay,
        checkInDate,
        duration,
        occupants,
        specialRequests,
        customer: {
          name: customerName,
          email: customerEmail || currentUser?.email || '',
          phone: customerPhone
        }
      })
      setSubmittedBooking(booking)
    } catch (err) {
      setError(err.message || 'Failed to submit booking request.')
    } finally {
      setSubmitting(false)
    }
  }

  // Confirmation view
  if (submittedBooking) {
    return (
      <div className="page-container confirmation-page">
        <div className="confirmation-card">
          <div className="confirmation-icon">✓</div>
          <h1 className="confirmation-title">Booking Request Sent!</h1>
          <p className="confirmation-subtitle">
            Your accommodation request has been submitted directly to the property owner.
          </p>

          <div className="order-details-box">
            <div className="order-detail-row">
              <span>Booking ID:</span>
              <strong>{submittedBooking.id}</strong>
            </div>
            <div className="order-detail-row">
              <span>Property:</span>
              <strong>{submittedBooking.stayName}</strong>
            </div>
            <div className="order-detail-row">
              <span>Expected Check-in:</span>
              <strong>{submittedBooking.checkInDate}</strong>
            </div>
            <div className="order-detail-row">
              <span>Duration:</span>
              <strong>{submittedBooking.duration}</strong>
            </div>
            <div className="order-detail-row">
              <span>Current Status:</span>
              <span className="badge-status-pending">Pending Owner Acceptance</span>
            </div>
          </div>

          <p className="order-note-text">
            The property owner ({stay.owner?.name}) will review your request and get in touch with you at <strong>{customerPhone}</strong> to confirm your room visit and paperwork.
          </p>

          <div className="confirmation-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/my-bookings-orders')}
            >
              Go to My Bookings
            </button>
            <Link to="/accommodation" className="btn btn-outline">
              Explore More Stays
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container stay-booking-page">
      <div className="page-header-banner mb-3">
        <div className="section-tag text-teal">ZERO BROKERAGE</div>
        <h1 className="page-title">Book Accommodation Request</h1>
        <p className="page-desc">
          Send your direct stay reservation inquiry to the property host.
        </p>
      </div>

      {error && (
        <div className="alert-box alert-error mb-3">
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="booking-layout-grid">
        {/* Left Form: Booking inputs */}
        <div className="booking-form-panel">
          <div className="form-card mb-3">
            <h3 className="form-card-title">1. Tenant Information</h3>
            <div className="form-grid-2col">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Your full name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  className="form-control"
                  placeholder="+91 98765 43210"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="your.email@example.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-card mb-3">
            <h3 className="form-card-title">2. Stay Details</h3>
            <div className="form-grid-2col">
              <div className="form-group">
                <label className="form-label">Expected Check-in Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={checkInDate}
                  min={getLocalDateString()}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Intended Duration of Stay</label>
                <select
                  className="form-control"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                >
                  <option value="1 Month">1 Month (Short Stay)</option>
                  <option value="3 Months">3 Months</option>
                  <option value="6 Months">6 Months (Standard)</option>
                  <option value="11 Months">11 Months (Standard Agreement)</option>
                  <option value="1 Year+">1 Year or Longer</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Number of Occupants</label>
              <select
                className="form-control"
                value={occupants}
                onChange={(e) => setOccupants(Number(e.target.value))}
              >
                <option value="1">1 Person (Single tenant)</option>
                <option value="2">2 Persons (Twin sharing / couple / friend)</option>
                <option value="3">3 Persons (Triple sharing)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Special Requests / Preferences</label>
              <textarea
                className="form-control"
                rows="3"
                placeholder="e.g. Need vehicle parking, vegetarian food preference, upper floor room, late night study..."
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
              ></textarea>
            </div>
          </div>
        </div>

        {/* Right Summary Panel */}
        <div className="booking-summary-panel">
          <div className="summary-card">
            <h3 className="summary-title">Selected Accommodation</h3>
            <div className="booking-property-card">
              <img src={stay.image} alt={stay.name} className="booking-prop-thumb" />
              <div>
                <h4 className="booking-prop-title">{stay.name}</h4>
                <p className="booking-prop-location">📍 {stay.location}</p>
                <span className="badge-type">{stay.type}</span>
              </div>
            </div>

            <hr className="owner-divider" />

            <div className="summary-lines">
              <div className="summary-line">
                <span>Monthly Rent</span>
                <span>₹{monthlyRent.toLocaleString()}</span>
              </div>
              <div className="summary-line">
                <span>Security Deposit (Refundable)</span>
                <span>₹{securityDeposit.toLocaleString()}</span>
              </div>
              <div className="summary-line">
                <span>Brokerage Commission</span>
                <span className="text-success font-bold">₹0 Free</span>
              </div>
              <hr className="owner-divider" />
              <div className="summary-line summary-total-line">
                <span>Advance Required</span>
                <span>₹{(monthlyRent + securityDeposit).toLocaleString()}</span>
              </div>
            </div>

            <div className="booking-owner-contact-pill mt-3">
              <span>Host: <strong>{stay.owner?.name}</strong></span>
              <span>📞 {stay.owner?.phone}</span>
            </div>

            <button type="submit" className="btn btn-primary w-full btn-lg mt-3" disabled={submitting}>
              {submitting ? 'Submitting Request...' : 'Submit Booking Request'}
            </button>
            <p className="text-center text-muted small mt-2">
              Status will remain <strong>Pending</strong> until owner confirms.
            </p>
          </div>
        </div>
      </form>
    </div>
  )
}
