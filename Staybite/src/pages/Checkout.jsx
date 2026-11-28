import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import EmptyState from '../components/EmptyState'

export default function Checkout() {
  const { currentUser } = useAuth()
  const { cart, placeFoodOrder } = useApp()
  const navigate = useNavigate()

  const [deliveryType, setDeliveryType] = useState('Home Delivery') // 'Home Delivery' or 'Self Pickup'
  const [customerName, setCustomerName] = useState(currentUser?.name || '')
  const [contactNumber, setContactNumber] = useState(currentUser?.phone || '')
  const [address, setAddress] = useState('')
  const [timeSlot, setTimeSlot] = useState('As soon as ready (30-45 mins)')
  const [notes, setNotes] = useState('')
  const [placedOrder, setPlacedOrder] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const deliveryCharge = deliveryType === 'Self Pickup' ? 0 : subtotal >= 300 ? 0 : 30
  const packagingFee = subtotal > 0 ? 15 : 0
  const totalAmount = subtotal + deliveryCharge + packagingFee

  if (cart.length === 0 && !placedOrder) {
    return (
      <div className="page-container py-8">
        <EmptyState
          title="No Items to Checkout"
          description="Your cart is currently empty. Add delicious homemade food to place an order."
          actionText="Browse Homemade Food"
          actionLink="/food"
        />
      </div>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!customerName.trim()) {
      setError('Please provide your name.')
      return
    }
    if (!contactNumber.trim()) {
      setError('Please provide your active contact phone number.')
      return
    }
    if (deliveryType === 'Home Delivery' && !address.trim()) {
      setError('Please enter your complete delivery address.')
      return
    }

    setSubmitting(true)
    try {
      const order = await placeFoodOrder({
        customer: {
          name: customerName,
          email: currentUser?.email || '',
          phone: contactNumber
        },
        deliveryType,
        address: deliveryType === 'Home Delivery' ? address : 'Self Pickup from Home Cook',
        contactNumber,
        timeSlot,
        notes
      })
      setPlacedOrder(order)
    } catch (err) {
      setError(err.message || 'Failed to submit order.')
    } finally {
      setSubmitting(false)
    }
  }

  // If order was successfully placed, display the confirmation screen
  if (placedOrder) {
    return (
      <div className="page-container confirmation-page">
        <div className="confirmation-card">
          <div className="confirmation-icon">✓</div>
          <h1 className="confirmation-title">Food Order Received!</h1>
          <p className="confirmation-subtitle">
            Your home-cooked meal request has been sent to the home cook.
          </p>

          <div className="order-details-box">
            <div className="order-detail-row">
              <span>Order Reference ID:</span>
              <strong>{placedOrder.id}</strong>
            </div>
            <div className="order-detail-row">
              <span>Current Status:</span>
              <span className="badge-status-pending">Pending Cook Acceptance</span>
            </div>
            <div className="order-detail-row">
              <span>Delivery Option:</span>
              <strong>{placedOrder.deliveryType}</strong>
            </div>
            <div className="order-detail-row">
              <span>Estimated Delivery / Pickup:</span>
              <strong>{placedOrder.timeSlot}</strong>
            </div>
            <div className="order-detail-row">
              <span>Total Amount:</span>
              <strong>₹{placedOrder.totalAmount} (Pay on Delivery / UPI)</strong>
            </div>
          </div>

          <p className="order-note-text">
            The home chef will prepare your meal with fresh ingredients. You can monitor progress in real-time under your orders dashboard.
          </p>

          <div className="confirmation-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/my-bookings-orders')}
            >
              View in My Orders
            </button>
            <Link to="/food" className="btn btn-outline">
              Order More Food
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container checkout-page">
      <div className="page-header-banner mb-3">
        <div className="section-tag text-teal">ORDER CHECKOUT</div>
        <h1 className="page-title">Homemade Meal Checkout</h1>
        <p className="page-desc">
          Complete your delivery and contact details to finalize your order.
        </p>
      </div>

      {error && (
        <div className="alert-box alert-error mb-3">
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="checkout-layout-grid">
        {/* Left Form: Delivery details */}
        <div className="checkout-form-panel">
          {/* Delivery or Pickup Toggle */}
          <div className="form-card mb-3">
            <h3 className="form-card-title">1. Fulfillment Method</h3>
            <div className="delivery-type-options">
              <label className={`delivery-option-box ${deliveryType === 'Home Delivery' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="deliveryType"
                  checked={deliveryType === 'Home Delivery'}
                  onChange={() => setDeliveryType('Home Delivery')}
                />
                <div>
                  <strong>🛵 Home Delivery</strong>
                  <p>Delivered warm in spill-proof eco containers to your doorstep</p>
                </div>
              </label>

              <label className={`delivery-option-box ${deliveryType === 'Self Pickup' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="deliveryType"
                  checked={deliveryType === 'Self Pickup'}
                  onChange={() => setDeliveryType('Self Pickup')}
                />
                <div>
                  <strong>🛍️ Self Pickup</strong>
                  <p>Pick up fresh meal directly from the home cook's address</p>
                </div>
              </label>
            </div>
          </div>

          {/* Customer & Address Details */}
          <div className="form-card mb-3">
            <h3 className="form-card-title">2. Customer & Location Details</h3>

            <div className="form-grid-2col">
              <div className="form-group">
                <label className="form-label">Recipient Name</label>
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
                <label className="form-label">Contact Phone Number</label>
                <input
                  type="tel"
                  className="form-control"
                  placeholder="e.g. +91 98765 43210"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  required
                />
              </div>
            </div>

            {deliveryType === 'Home Delivery' && (
              <div className="form-group">
                <label className="form-label">Full Delivery Address (Hostel / PG / Flat No, Street)</label>
                <textarea
                  className="form-control"
                  rows="3"
                  placeholder="Room No, PG / Hostel Name, Building, Street, Landmark, Bangalore"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                ></textarea>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Preferred Time Slot</label>
              <select
                className="form-control"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
              >
                <option value="As soon as ready (30-45 mins)">As soon as ready (approx 30-45 mins)</option>
                <option value="Lunch (12:30 PM - 1:30 PM)">Lunch (12:30 PM - 1:30 PM)</option>
                <option value="Lunch (1:30 PM - 2:30 PM)">Lunch (1:30 PM - 2:30 PM)</option>
                <option value="Dinner (7:30 PM - 8:30 PM)">Dinner (7:30 PM - 8:30 PM)</option>
                <option value="Dinner (8:30 PM - 9:30 PM)">Dinner (8:30 PM - 9:30 PM)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Special Cooking Instructions (Optional)</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Less spicy, mild salt, extra pickle..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Right Summary Panel */}
        <div className="checkout-summary-panel">
          <div className="summary-card">
            <h3 className="summary-title">Order Summary</h3>
            <div className="checkout-items-preview">
              {cart.map((item) => (
                <div key={item.foodId} className="checkout-item-preview-row">
                  <div>
                    <span className="item-qty">{item.quantity}x</span>
                    <span className="item-name">{item.name}</span>
                  </div>
                  <span className="item-price">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            <hr className="owner-divider" />

            <div className="summary-lines">
              <div className="summary-line">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="summary-line">
                <span>Packaging</span>
                <span>₹{packagingFee}</span>
              </div>
              <div className="summary-line">
                <span>Delivery Charge</span>
                <span>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span>
              </div>
              <hr className="owner-divider" />
              <div className="summary-line summary-total-line">
                <span>Total Due</span>
                <span>₹{totalAmount}</span>
              </div>
            </div>

            <div className="payment-demo-notice">
              <span>💳 Pay Cash or UPI on Delivery / Pickup</span>
            </div>

            <button type="submit" className="btn btn-primary w-full btn-lg mt-3" disabled={submitting}>
              {submitting ? 'Placing Order...' : `Place Food Order (₹${totalAmount})`}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
