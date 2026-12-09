import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import EmptyState from '../components/EmptyState'

export default function Cart() {
  const {
    cart,
    stayCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    removeStayFromCart,
    clearStayCart,
  } = useApp()

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const deliveryCharge = subtotal >= 300 || subtotal === 0 ? 0 : 30
  const packagingFee = subtotal > 0 ? 15 : 0
  const grandTotal = subtotal + deliveryCharge + packagingFee

  if (cart.length === 0 && stayCart.length === 0) {
    return (
      <div className="page-container py-8">
        <EmptyState
          title="Your Cart is Empty"
          description="Explore verified accommodations and fresh homemade meals cooked by neighborhood families!"
          actionText="Browse Homemade Food"
          actionLink="/food"
        />
        <div className="text-center mt-3">
          <Link to="/accommodation" className="btn btn-outline">
            Browse Stays &amp; PGs
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container cart-page">
      <div className="page-header-banner mb-3">
        <div className="section-tag text-teal">YOUR SELECTION</div>
        <h1 className="page-title">My StayBite Cart</h1>
        <p className="page-desc">
          Review your saved accommodations and homemade meals before booking or checking out.
        </p>
      </div>

      {/* Saved Stays Section */}
      {stayCart.length > 0 && (
        <div className="cart-items-wrapper mb-4">
          <div className="cart-table-header">
            <span>Stay &amp; Location</span>
            <span>Monthly Rent</span>
            <span>Deposit</span>
            <span>Booking</span>
            <span>Action</span>
          </div>

          <div className="cart-items-list">
            {stayCart.map((stay) => (
              <div key={stay.stayId} className="cart-item-row">
                <div className="cart-item-info">
                  <img src={stay.image} alt={stay.name} className="cart-item-thumb" />
                  <div>
                    <h4 className="cart-item-title">
                      <Link to={`/accommodation/${stay.stayId}`}>{stay.name}</Link>
                    </h4>
                    <span className="cart-item-cook">
                      {stay.type} • {stay.location}
                    </span>
                  </div>
                </div>

                <div className="cart-item-price">
                  ₹{Number(stay.rent || 0).toLocaleString()}/mo
                </div>

                <div className="cart-item-price">
                  ₹{Number(stay.deposit || 0).toLocaleString()}
                </div>

                <div>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    title="Remove this stay from your cart to book it"
                    disabled
                  >
                    Remove to Book
                  </button>
                </div>

                <div>
                  <button
                    type="button"
                    className="remove-btn"
                    onClick={() => removeStayFromCart(stay.stayId)}
                    title="Remove stay"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-actions-bar">
            <Link to="/accommodation" className="btn btn-outline">
              ← Browse More Stays
            </Link>
            <button
              type="button"
              className="btn btn-outline text-danger"
              onClick={clearStayCart}
            >
              Clear Stays
            </button>
          </div>
        </div>
      )}

      {/* Homemade Food Cart Section */}
      {cart.length > 0 && (
        <div className="cart-layout-grid">
          {/* Left: Cart Items Table/List */}
          <div className="cart-items-wrapper">
            <div className="cart-table-header">
              <span>Dish &amp; Cook</span>
              <span>Price</span>
              <span>Quantity</span>
              <span>Subtotal</span>
              <span>Action</span>
            </div>

            <div className="cart-items-list">
              {cart.map((item) => (
                <div key={item.foodId} className="cart-item-row">
                  {/* Dish Info */}
                  <div className="cart-item-info">
                    <img src={item.image} alt={item.name} className="cart-item-thumb" />
                    <div>
                      <h4 className="cart-item-title">
                        <Link to={`/food/${item.foodId}`}>{item.name}</Link>
                      </h4>
                      <span className="cart-item-cook">By {item.cookName}</span>
                    </div>
                  </div>

                  {/* Unit Price */}
                  <div className="cart-item-price">₹{item.price}</div>

                  {/* Quantity Controls */}
                  <div className="cart-quantity-box">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateCartQuantity(item.foodId, -1)}
                    >
                      -
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateCartQuantity(item.foodId, 1)}
                    >
                      +
                    </button>
                  </div>

                  {/* Item Total */}
                  <div className="cart-item-total font-semibold">
                    ₹{item.price * item.quantity}
                  </div>

                  {/* Remove */}
                  <div>
                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => removeFromCart(item.foodId)}
                      title="Remove item"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-actions-bar">
              <Link to="/food" className="btn btn-outline">
                ← Add More Homemade Food
              </Link>
              <button
                type="button"
                className="btn btn-outline text-danger"
                onClick={clearCart}
              >
                Clear Food Cart
              </button>
            </div>
          </div>

          {/* Right: Order Summary Sidebar */}
          <div className="cart-summary-sidebar">
            <div className="summary-card">
              <h3 className="summary-title">Order Bill Summary</h3>
              <hr className="owner-divider" />

              <div className="summary-lines">
                <div className="summary-line">
                  <span>Food Subtotal ({cart.reduce((a, b) => a + b.quantity, 0)} items)</span>
                  <span>₹{subtotal}</span>
                </div>

                <div className="summary-line">
                  <span>Eco Packaging Fee</span>
                  <span>₹{packagingFee}</span>
                </div>

                <div className="summary-line">
                  <span>Delivery Charge</span>
                  <span>
                    {deliveryCharge === 0 ? (
                      <strong className="text-success">FREE</strong>
                    ) : (
                      `₹${deliveryCharge}`
                    )}
                  </span>
                </div>

                {subtotal < 300 && (
                  <div className="delivery-free-hint">
                    💡 Add ₹{300 - subtotal} more to get <strong>Free Delivery</strong>!
                  </div>
                )}

                <hr className="owner-divider" />

                <div className="summary-line summary-total-line">
                  <span>Grand Total</span>
                  <span>₹{grandTotal}</span>
                </div>
              </div>

              <Link to="/checkout" className="btn btn-primary w-full btn-lg mt-3">
                Proceed to Checkout &rarr;
              </Link>

              <div className="safe-checkout-badge mt-2">
                <span>🔒 100% Homemade &amp; Fresh Meal Guarantee</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
