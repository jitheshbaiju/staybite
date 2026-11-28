import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function FoodCard({ food }) {
  const { addToCart } = useApp()

  if (!food) return null

  const isVeg = food.foodType?.toLowerCase() === 'vegetarian'

  return (
    <div className="food-card">
      {/* Food Image with Badges */}
      <div className="food-card-img-wrapper">
        <img
          src={food.image}
          alt={food.name}
          className="food-card-img"
          loading="lazy"
        />
        <div className="food-card-top-badges">
          <span className="badge-category">{food.category}</span>
          <span className={`badge-diet ${isVeg ? 'badge-veg' : 'badge-nonveg'}`}>
            <span className="diet-dot"></span>
            {isVeg ? 'Veg' : 'Non-Veg'}
          </span>
        </div>
        <div className="food-card-rating">
          <svg width="14" height="14" fill="#F59E0B" viewBox="0 0 24 24">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
          </svg>
          <span className="rating-num">{food.rating}</span>
          <span className="rating-count">({food.reviewsCount || 45})</span>
        </div>
      </div>

      {/* Food Content */}
      <div className="food-card-body">
        <h3 className="food-card-title" title={food.name}>
          <Link to={`/food/${food.id}`}>{food.name}</Link>
        </h3>

        <div className="food-card-cook-info">
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <span className="cook-name">By {food.cook?.name || 'Local Home Cook'}</span>
        </div>

        <p className="food-card-desc">
          {food.description?.length > 70
            ? `${food.description.slice(0, 70)}...`
            : food.description}
        </p>

        {/* Footer: Price & Add to Cart */}
        <div className="food-card-footer">
          <div className="food-card-price">
            <span className="price-currency">₹</span>
            <span className="price-amount">{food.price}</span>
            <span className="price-unit">/ plate</span>
          </div>

          <div className="food-card-actions">
            <Link to={`/food/${food.id}`} className="btn btn-sm btn-outline">
              Details
            </Link>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => addToCart(food, 1)}
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
