import { useState } from 'react'
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { useChat } from '../context/ChatContext'
import EmptyState from '../components/EmptyState'

export default function FoodDetails() {
  const { id } = useParams()
  const { foods, cart, foodOrders, addToCart, showToast } = useApp()
  const { currentUser, isAuthenticated } = useAuth()
  const { startChatWithHost } = useChat()
  const navigate = useNavigate()
  const location = useLocation()

  const food = foods.find((f) => f.id === id)
  const isInCart = cart.some((item) => item.foodId === id)
  const confirmedOrder = foodOrders.find(
    (order) =>
      ['Accepted', 'Preparing', 'Ready for Delivery', 'Delivered'].includes(order.status) &&
      order.items?.some((item) => item.foodId === id)
  )
  const [quantity, setQuantity] = useState(1)

  if (!food) {
    return (
      <div className="page-container py-8">
        <EmptyState
          title="Dish Not Found"
          description="The homemade dish you are looking for is currently not available."
          actionText="Browse Home Meals"
          actionLink="/food"
        />
      </div>
    )
  }

  const isVeg = food.foodType?.toLowerCase() === 'vegetarian'

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      showToast('Please login first to add food to your cart.', 'info')
      navigate('/login', { state: { from: location } })
      return
    }
    addToCart(food, quantity)
  }

  const handleOrderNow = () => {
    if (!isAuthenticated) {
      showToast('Please login first to access your cart and checkout.', 'info')
      navigate('/login', { state: { from: location } })
      return
    }
    addToCart(food, quantity)
    navigate('/cart')
  }

  const handleChatWithHost = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/food/${food.id}` } })
      return
    }
    if (!confirmedOrder) {
      showToast('Direct host chat is available after your order is confirmed.', 'info')
      return
    }
    startChatWithHost({ orderId: confirmedOrder.id })
  }

  return (
    <div className="page-container food-details-page">
      {/* Breadcrumb Navigation */}
      <nav className="breadcrumb-nav">
        <Link to="/">Home</Link>
        <span>&rsaquo;</span>
        <Link to="/food">Homemade Food</Link>
        <span>&rsaquo;</span>
        <span className="breadcrumb-current">{food.name}</span>
      </nav>

      <div className="food-details-grid">
        {/* Left: Food Image */}
        <div className="food-details-media">
          <div className="food-main-img-card">
            <img src={food.image} alt={food.name} className="food-main-img" />
            <div className="food-img-badges">
              <span className={`badge-diet ${isVeg ? 'badge-veg' : 'badge-nonveg'}`}>
                <span className="diet-dot"></span>
                {isVeg ? 'Pure Vegetarian' : 'Non-Vegetarian'}
              </span>
              <span className="badge-category">{food.category}</span>
            </div>
          </div>

          {/* Home Cook Details Card */}
          {food.cook && (
            <div className="cook-profile-card mt-3">
              <div className="cook-card-header">
                <div className="cook-avatar-badge-lg">
                  {food.cook.name.charAt(0)}
                </div>
                <div>
                  <h4 className="cook-name-lg">{food.cook.name}</h4>
                  <p className="cook-experience-text">{food.cook.role || 'Home Cook'} • {food.cook.experience || '10+ years exp'}</p>
                  <p className="cook-location-text">📍 {food.cook.location || 'Local Home Kitchen'}</p>
                </div>
              </div>
              <hr className="owner-divider" />
              <div className="cook-stats-row">
                <div>
                  <span className="cook-stat-val">★ {food.cook.rating || '4.9'}</span>
                  <span className="cook-stat-lbl">Kitchen Rating</span>
                </div>
                <div>
                  <span className="cook-stat-val">{food.cook.ordersFulfilled || '250'}+</span>
                  <span className="cook-stat-lbl">Dishes Served</span>
                </div>
                <div>
                  <span className="cook-stat-val">100%</span>
                  <span className="cook-stat-lbl">Hygienic Home Made</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Food Details & Order Actions */}
        <div className="food-details-content">
          <div className="food-details-header">
            <h1 className="food-title-lg">{food.name}</h1>
            <div className="food-rating-row">
              <div className="rating-pill">
                ★ {food.rating} ({food.reviewsCount || 40} verified diners)
              </div>
              <span className="dot-separator">•</span>
              <span className="text-teal font-medium">Fresh Daily Preparation</span>
            </div>

            <div className="food-price-banner">
              <span className="food-price-currency">₹</span>
              <span className="food-price-amount">{food.price}</span>
              <span className="food-price-unit">per meal plate</span>
            </div>
          </div>

          <div className="details-section-card">
            <h3 className="section-card-title">Dish Description</h3>
            <p className="food-description-text">{food.description}</p>
          </div>

          {/* Ingredients */}
          {food.ingredients && (
            <div className="details-section-card">
              <h3 className="section-card-title">Key Homemade Ingredients</h3>
              <div className="ingredients-tags-wrapper">
                {food.ingredients.map((item, idx) => (
                  <span key={idx} className="ingredient-tag">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Delivery & Quantity Card */}
          <div className="food-order-cta-box">
            <div className="order-cta-row">
              <div className="availability-item">
                <span className="info-label">Available Batch Quantity:</span>
                <strong className="text-success">{food.availableQuantity || 15} plates left today</strong>
              </div>
              <div className="availability-item">
                <span className="info-label">Service Type:</span>
                <strong>{food.deliveryInfo || 'Pickup & Home Delivery within 3 km'}</strong>
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="quantity-selection-wrapper">
              <span className="quantity-label">Select Quantity:</span>
              <div className="quantity-counter">
                <button
                  type="button"
                  className="counter-btn"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={isInCart || quantity <= 1}
                >
                  -
                </button>
                <span className="counter-val">{quantity}</span>
                <button
                  type="button"
                  className="counter-btn"
                  onClick={() => setQuantity(Math.min(food.availableQuantity || 20, quantity + 1))}
                  disabled={isInCart || quantity >= (food.availableQuantity || 20)}
                >
                  +
                </button>
              </div>
              <span className="quantity-total-preview">
                Total: <strong>₹{food.price * quantity}</strong>
              </span>
            </div>

            {/* Actions */}
            <div className="food-cta-buttons">
              <button
                type="button"
                className="btn btn-outline btn-lg w-full"
                onClick={handleAddToCart}
                disabled={isInCart}
              >
                {isInCart ? 'Already in Cart' : 'Add to Cart'}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-lg w-full"
                onClick={handleOrderNow}
                disabled={isInCart}
              >
                {isInCart ? 'Already in Cart' : 'Proceed to Checkout'}
              </button>
            </div>

            <button
              type="button"
              className="btn btn-teal btn-lg w-full mt-2"
              onClick={handleChatWithHost}
              disabled={!confirmedOrder || currentUser?.role !== 'Customer'}
            >
              {confirmedOrder && currentUser?.role === 'Customer'
                ? `💬 Chat with Food Host (${food.cook?.name || 'Chef'})`
                : 'Chat available to customers after confirmation'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
