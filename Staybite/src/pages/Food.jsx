import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import FoodCard from '../components/FoodCard'
import EmptyState from '../components/EmptyState'

const MEAL_CATEGORIES = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Snacks']

export default function Food() {
  const { foods } = useApp()
  const [searchParams, setSearchParams] = useSearchParams()

  const [searchQuery, setSearchQuery] = useState(searchParams.get('query') || '')
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All')
  const [dietFilter, setDietFilter] = useState('All') // 'All', 'Vegetarian', 'Non-Vegetarian'
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '')
  const [sortBy, setSortBy] = useState('popular')

  const resetFilters = () => {
    setSearchQuery('')
    setSelectedCategory('All')
    setDietFilter('All')
    setMaxPrice('')
    setSortBy('popular')
    setSearchParams({})
  }

  // Get distinct list of home cooks for the featured cooks strip
  const featuredCooks = useMemo(() => {
    const map = new Map()
    foods.forEach((item) => {
      if (item.cook && !map.has(item.cook.name)) {
        map.set(item.cook.name, item.cook)
      }
    })
    return Array.from(map.values())
  }, [foods])

  // Filtered food list
  const filteredFoods = useMemo(() => {
    return foods
      .filter((food) => {
        // Query search
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase()
          const matches =
            food.name.toLowerCase().includes(q) ||
            food.description?.toLowerCase().includes(q) ||
            food.cook?.name?.toLowerCase().includes(q) ||
            food.cook?.location?.toLowerCase().includes(q)
          if (!matches) return false
        }

        // Category
        if (selectedCategory !== 'All' && food.category !== selectedCategory) {
          return false
        }

        // Diet Filter
        if (dietFilter !== 'All' && food.foodType !== dietFilter) {
          return false
        }

        // Price
        if (maxPrice && food.price > Number(maxPrice)) {
          return false
        }

        return true
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price
        if (sortBy === 'price-high') return b.price - a.price
        if (sortBy === 'rating') return b.rating - a.rating
        return (b.reviewsCount || 0) - (a.reviewsCount || 0)
      })
  }, [foods, searchQuery, selectedCategory, dietFilter, maxPrice, sortBy])

  return (
    <div className="page-container food-page">
      {/* Banner */}
      <div className="page-header-banner">
        <div className="section-tag text-orange">HYGIENIC HOME COOKING</div>
        <h1 className="page-title">Homemade Food by Local Cooks</h1>
        <p className="page-desc">
          Hot, healthy, and authentic meals prepared in local home kitchens with zero commercial preservatives.
        </p>
      </div>

      {/* Featured Home Cooks Strip */}
      <section className="featured-cooks-strip">
        <div className="strip-header">
          <h3 className="strip-title">Verified Neighborhood Home Cooks</h3>
          <span className="strip-subtitle">Cooking fresh batches daily with pure ingredients</span>
        </div>
        <div className="cooks-avatar-cards-grid">
          {featuredCooks.map((cook, idx) => (
            <div key={idx} className="cook-mini-card">
              <div className="cook-avatar-badge">{cook.name.charAt(0)}</div>
              <div className="cook-meta">
                <span className="cook-mini-name">{cook.name}</span>
                <span className="cook-mini-loc">{cook.location}</span>
                <span className="cook-mini-orders">★ {cook.rating} ({cook.ordersFulfilled}+ orders)</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Controls Bar & Filters */}
      <div className="food-search-filter-box">
        <div className="food-search-row">
          <div className="search-input-wrapper">
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              placeholder="Search dishes (e.g. Thali, Rajma Chawal, Poha, Chicken Curry)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="food-search-input"
            />
          </div>

          <div className="food-filter-controls">
            {/* Diet Pill Buttons */}
            <div className="diet-toggles">
              <button
                type="button"
                className={`diet-toggle-btn ${dietFilter === 'All' ? 'active' : ''}`}
                onClick={() => setDietFilter('All')}
              >
                All Diets
              </button>
              <button
                type="button"
                className={`diet-toggle-btn veg ${dietFilter === 'Vegetarian' ? 'active' : ''}`}
                onClick={() => setDietFilter('Vegetarian')}
              >
                Pure Veg
              </button>
              <button
                type="button"
                className={`diet-toggle-btn nonveg ${dietFilter === 'Non-Vegetarian' ? 'active' : ''}`}
                onClick={() => setDietFilter('Non-Vegetarian')}
              >
                Non-Veg
              </button>
            </div>

            {/* Price Filter */}
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="sort-select"
            >
              <option value="">Any Budget</option>
              <option value="75">Under ₹75</option>
              <option value="120">Under ₹120</option>
              <option value="150">Under ₹150</option>
            </select>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="popular">Most Popular</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Category Pills Strip */}
        <div className="meal-category-pills">
          {MEAL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
          {(searchQuery || selectedCategory !== 'All' || dietFilter !== 'All' || maxPrice) && (
            <button type="button" className="clear-filters-link" onClick={resetFilters}>
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Foods Grid */}
      <main className="mt-4">
        {filteredFoods.length > 0 ? (
          <div className="cards-grid">
            {filteredFoods.map((food) => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Homemade Meals Found"
            description="We couldn't find any dishes matching your query or filter preferences. Try clearing filters or searching for something else."
            actionText="Clear Filters"
            onAction={resetFilters}
          />
        )}
      </main>
    </div>
  )
}
