import { useState } from 'react'
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import EmptyState from '../components/EmptyState'

export default function StayDetails() {
  const { id } = useParams()
  const { stays, addStayToCart, showToast } = useApp()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const stay = stays.find((s) => s.id === id)

  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [showContactModal, setShowContactModal] = useState(false)
  const [contactSuccess, setContactSuccess] = useState(false)
  const [inquiryMsg, setInquiryMsg] = useState('')

  if (!stay) {
    return (
      <div className="page-container py-8">
        <EmptyState
          title="Property Not Found"
          description="The accommodation you are looking for does not exist or may have been unlisted."
          actionText="Browse Stays"
          actionLink="/accommodation"
        />
      </div>
    )
  }

  const galleryImages = stay.images && stay.images.length > 0 ? stay.images : [stay.image]

  const handleAddStayToCart = () => {
    if (!isAuthenticated) {
      showToast('Please login first to add a stay to your cart.', 'info')
      navigate('/login', { state: { from: location } })
      return
    }
    addStayToCart(stay)
  }

  const handleOpenContact = () => {
    if (!isAuthenticated) {
      showToast('Please login first to contact the property owner.', 'info')
      navigate('/login', { state: { from: location } })
      return
    }
    setShowContactModal(true)
  }

  const handleInquirySubmit = (e) => {
    e.preventDefault()
    setContactSuccess(true)
    setTimeout(() => {
      setShowContactModal(false)
      setContactSuccess(false)
      setInquiryMsg('')
    }, 2500)
  }

  return (
    <div className="page-container stay-details-page">
      {/* Breadcrumb Navigation */}
      <nav className="breadcrumb-nav">
        <Link to="/">Home</Link>
        <span>&rsaquo;</span>
        <Link to="/accommodation">Accommodations</Link>
        <span>&rsaquo;</span>
        <span className="breadcrumb-current">{stay.name}</span>
      </nav>

      {/* Title & Location Header */}
      <div className="details-header">
        <div>
          <div className="details-tag-row">
            <span className="badge-type">{stay.type}</span>
            {stay.gender && (
              <span className={`badge-gender badge-gender-${stay.gender.toLowerCase()}`}>
                {stay.gender}
              </span>
            )}
            <span className="badge-available">{stay.availability || 'Available'}</span>
          </div>
          <h1 className="details-title">{stay.name}</h1>
          <p className="details-location">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            {stay.location}
          </p>
        </div>

        <div className="details-price-badge-box">
          <span className="price-small-label">Monthly Rent</span>
          <div className="details-price-row">
            <span className="details-currency">₹</span>
            <span className="details-amount">{stay.rent.toLocaleString()}</span>
            <span className="details-period">/ mo</span>
          </div>
          {stay.deposit && (
            <span className="deposit-hint">Security Deposit: ₹{stay.deposit.toLocaleString()}</span>
          )}
        </div>
      </div>

      {/* Image Gallery */}
      <div className="gallery-section">
        <div className="main-gallery-image-box">
          <img
            src={galleryImages[activeImageIndex]}
            alt={stay.name}
            className="main-gallery-image"
          />
        </div>
        {galleryImages.length > 1 && (
          <div className="gallery-thumbnails-strip">
            {galleryImages.map((img, idx) => (
              <button
                key={idx}
                type="button"
                className={`thumbnail-btn ${activeImageIndex === idx ? 'active' : ''}`}
                onClick={() => setActiveImageIndex(idx)}
              >
                <img src={img} alt={`Thumbnail ${idx + 1}`} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Details Grid */}
      <div className="details-layout-grid">
        {/* Left Column: Description, Facilities, Rules */}
        <div className="details-info-left">
          {/* Overview */}
          <div className="details-section-card">
            <h3 className="section-card-title">About this Accommodation</h3>
            <p className="details-description">{stay.description}</p>
          </div>

          {/* Room Details */}
          {stay.roomDetails && (
            <div className="details-section-card">
              <h3 className="section-card-title">Room & Living Details</h3>
              <p className="room-details-text">{stay.roomDetails}</p>
            </div>
          )}

          {/* Facilities */}
          <div className="details-section-card">
            <h3 className="section-card-title">Facilities & Amenities</h3>
            <div className="amenities-grid">
              {stay.facilities?.map((facility, idx) => (
                <div key={idx} className="amenity-item">
                  <div className="amenity-check-icon">✓</div>
                  <span>{facility}</span>
                </div>
              ))}
            </div>
          </div>

          {/* House Rules */}
          {stay.houseRules && (
            <div className="details-section-card">
              <h3 className="section-card-title">House Rules & Policies</h3>
              <ul className="house-rules-list">
                {stay.houseRules.map((rule, idx) => (
                  <li key={idx}>
                    <span className="rule-bullet">•</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Column: Owner Info & Booking Action Card */}
        <div className="details-sidebar-right">
          {/* Sticky Booking Action Card */}
          <div className="booking-cta-card">
            <div className="booking-cta-header">
              <div>
                <span className="price-big-currency">₹</span>
                <span className="price-big-num">{stay.rent.toLocaleString()}</span>
                <span className="price-big-unit">/ month</span>
              </div>
              <div className="rating-pill">
                ★ {stay.rating} ({stay.reviewsCount || 15})
              </div>
            </div>

            <div className="booking-cta-meta">
              <div className="meta-row">
                <span>Availability:</span>
                <strong className="text-success">{stay.availability || 'Immediate'}</strong>
              </div>
              <div className="meta-row">
                <span>Brokerage:</span>
                <strong className="text-success">₹0 (Zero Brokerage)</strong>
              </div>
              <div className="meta-row">
                <span>Security Deposit:</span>
                <strong>₹{(stay.deposit || stay.rent * 2).toLocaleString()}</strong>
              </div>
            </div>

            <Link to={`/book-stay/${stay.id}`} className="btn btn-primary w-full btn-lg">
              Book Accommodation Request
            </Link>

            <button
              type="button"
              className="btn btn-teal w-full mt-2"
              onClick={handleAddStayToCart}
            >
              Add Stay to Cart
            </button>

            <button
              type="button"
              className="btn btn-outline w-full mt-2"
              onClick={handleOpenContact}
            >
              Contact Property Owner
            </button>
          </div>

          {/* Property Owner Profile Card */}
          {stay.owner && (
            <div className="owner-profile-card">
              <div className="owner-card-top">
                <div className="owner-avatar-circle">
                  {stay.owner.name.charAt(0)}
                </div>
                <div>
                  <h4 className="owner-name">{stay.owner.name}</h4>
                  <p className="owner-role-title">Property Owner / Host</p>
                  <div className="owner-rating-tag">★ {stay.owner.rating || '4.9'} Host Rating</div>
                </div>
              </div>
              <hr className="owner-divider" />
              <div className="owner-stats-list">
                <div className="owner-stat">
                  <span>Response Time:</span>
                  <strong>{stay.owner.responseRate || 'Under 30 mins'}</strong>
                </div>
                <div className="owner-stat">
                  <span>Listings:</span>
                  <strong>{stay.owner.propertiesCount || 2} Properties</strong>
                </div>
                <div className="owner-stat">
                  <span>Verified:</span>
                  <strong className="text-teal">ID Verified & Approved</strong>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Contact Owner Demo Modal */}
      {showContactModal && (
        <div className="modal-overlay">
          <div className="modal-dialog">
            <div className="modal-header">
              <h3 className="modal-title">Contact {stay.owner?.name || 'Property Owner'}</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowContactModal(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleInquirySubmit} className="modal-body">
              <div className="owner-quick-info-box">
                <p><strong>Property:</strong> {stay.name}</p>
                <p><strong>Owner Phone:</strong> {stay.owner?.phone || '+91 98765 43210'}</p>
                <p><strong>Owner Email:</strong> {stay.owner?.email || 'owner@staybite.demo'}</p>
              </div>

              <div className="form-group mt-3">
                <label className="form-label">Send a direct message / question</label>
                <textarea
                  className="form-control"
                  rows="3"
                  placeholder="Ask about room availability, visiting timings, food choices..."
                  value={inquiryMsg}
                  onChange={(e) => setInquiryMsg(e.target.value)}
                  required
                ></textarea>
              </div>

              {contactSuccess && (
                <div className="alert-box alert-success mt-2">
                  Message sent to {stay.owner?.name}! The host will respond shortly via phone/email.
                </div>
              )}

              <div className="modal-actions mt-3">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowContactModal(false)}
                >
                  Close
                </button>
                <button type="submit" className="btn btn-primary">
                  Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
