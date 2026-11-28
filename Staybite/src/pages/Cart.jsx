import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import EmptyState from '../components/EmptyState'

export default function Cart() {
  const { cart, updateCartQuantity, removeFromCart, clearCart } = useApp()

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const deliveryCharge = subtotal >= 300 || subtotal === 0 ? 0 : 30
  const packagingFee = subtotal > 0 ? 15 : 0
  const grandTotal = subtotal + deliveryCharge + packagingFee

  if (cart.length === 0) {
    return (
      <div className="page-container py-8">
        <EmptyState
          title="Your Food Cart is Empty"
          description="Explore fresh homemade thalis, biryanis, and snacks cooked by neighborhood families!"
          actionText="Browse Homemade Food"
          actionLink="/food"
        />
      </div>
    )
  }

  return (
    <div className="page-container cart-page">
      <div className="page-header-banner mb-3">
        <div className="section-tag text-teal">YOUR SELECTION</div>
        <h1 className="page-title">Homemade Food Cart</h1>
        <p className="page-desc">
          Review your delicious home-cooked meals before proceeding to order checkout.
        </p>
      </div>

      <div className="cart-layout-grid">
        {/* Left: Cart Items Table/List */}
        <div className="cart-items-wrapper">
          <div className="cart-table-header">
            <span>Dish & Cook</span>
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
                <div className="cart-item-price">
                  ₹{item.price}
                </div>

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
              Clear Cart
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
              <span>🔒 100% Homemade & Fresh Meal Guarantee</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
