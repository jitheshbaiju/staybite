import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'

export default function StayCard({ stay }) {
  const { addStayToCart, hasActiveStayBooking, showToast, stayCart } = useApp()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  if (!stay) return null

  const isInCart = stayCart.some((item) => item.stayId === stay.id)
  const hasActiveBooking = hasActiveStayBooking(stay.id)
  const isUnavailable = isInCart || hasActiveBooking
  const extraFacilities = Math.max(
    0,
    (stay.facilityCount ?? stay.facilities?.length ?? 0) - (stay.facilities?.length ?? 0)
  )

  const handleAddStayToCart = () => {
    if (!isAuthenticated) {
      showToast('Please login first to add a stay to your cart.', 'info')
      navigate('/login', { state: { from: location } })
      return
    }
    addStayToCart(stay)
  }

  return (
    <div className="stay-card">
      {/* Property Image & Badges */}
      <div className="stay-card-img-wrapper">
        <img
          src={stay.image}
          alt={stay.name}
          className="stay-card-img"
          loading="lazy"
        />
        <div className="stay-card-top-badges">
          <span className="badge-type">{stay.type}</span>
          {stay.gender && (
            <span className={`badge-gender badge-gender-${stay.gender.toLowerCase()}`}>
              {stay.gender}
            </span>
          )}
        </div>
        <div className="stay-card-rating">
          <svg width="14" height="14" fill="#F59E0B" viewBox="0 0 24 24">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
          </svg>
          <span className="rating-num">{stay.rating}</span>
          <span className="rating-count">({stay.reviewsCount || 20})</span>
        </div>
      </div>

      {/* Property Body */}
      <div className="stay-card-body">
        <h3 className="stay-card-title" title={stay.name}>
          <Link to={`/accommodation/${stay.id}`}>{stay.name}</Link>
        </h3>

        <div className="stay-card-location">
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          <span>{stay.location}</span>
        </div>

        {/* Facilities Preview */}
        {stay.facilities && (
          <div className="stay-card-facilities">
            {stay.facilities.slice(0, 3).map((facility, idx) => (
              <span key={idx} className="facility-pill">
                {facility}
              </span>
            ))}
            {extraFacilities > 0 && (
              <span className="facility-pill-more">+{extraFacilities} more</span>
            )}
          </div>
        )}

        {/* Rent & Action Buttons */}
        <div className="stay-card-footer">
          <div className="stay-card-price">
            <span className="price-currency">₹</span>
            <span className="price-amount">{stay.rent.toLocaleString()}</span>
            <span className="price-period">/ month</span>
          </div>

          <div className="stay-card-actions">
            <Link
              to={isAuthenticated ? `/accommodation/${stay.id}` : '/login'}
              state={isAuthenticated ? undefined : { from: { pathname: `/accommodation/${stay.id}` } }}
              className="btn btn-sm btn-outline"
            >
              {isAuthenticated ? 'Details' : 'Login for details'}
            </Link>
            {isAuthenticated && (
              <>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={handleAddStayToCart}
                  disabled={isUnavailable}
                >
                  {isInCart ? 'In Cart' : hasActiveBooking ? 'Already Booked' : 'Add to Cart'}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => navigate(`/book-stay/${stay.id}`)}
                  disabled={isUnavailable}
                >
                  {hasActiveBooking ? 'Already Booked' : isInCart ? 'In Cart' : 'Book'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
