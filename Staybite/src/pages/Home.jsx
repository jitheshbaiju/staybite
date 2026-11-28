import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import SearchBar from '../components/SearchBar'
import StayCard from '../components/StayCard'
import FoodCard from '../components/FoodCard'

export default function Home() {
  const { stays, foods } = useApp()

  const featuredStays = stays.slice(0, 3)
  const featuredFoods = foods.slice(0, 3)

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-backdrop"></div>
        <div className="hero-content-wrapper">
          <div className="hero-badge-pill">
            <span className="sparkle-icon">✨</span>
            <span>All-In-One Platform for Students & Working Professionals</span>
          </div>

          <h1 className="hero-heading">
            Find Your <span className="text-teal">Stay</span> and <span className="text-orange">Homemade Food</span>
          </h1>

          <p className="hero-subheading">
            <strong>StayBite</strong> connects students and employees with verified, affordable PGs, hostels, and flats, while delivering fresh, healthy home-cooked meals straight from local kitchens.
          </p>

          {/* Quick Metrics */}
          <div className="hero-stats-row">
            <div className="hero-stat-item">
              <span className="stat-number">500+</span>
              <span className="stat-label">Verified Stays</span>
            </div>
            <div className="hero-stat-divider"></div>
            <div className="hero-stat-item">
              <span className="stat-number">1,200+</span>
              <span className="stat-label">Home Cooks</span>
            </div>
            <div className="hero-stat-divider"></div>
            <div className="hero-stat-item">
              <span className="stat-number">98%</span>
              <span className="stat-label">Happy Residents</span>
            </div>
          </div>

          {/* SearchBar Widget */}
          <div className="hero-search-container">
            <SearchBar initialMode="stays" />
          </div>
        </div>
      </section>

      {/* Popular Accommodation Section */}
      <section className="section-container">
        <div className="section-header">
          <div>
            <div className="section-tag">AFFORDABLE LIVING</div>
            <h2 className="section-title">Popular Accommodation Options</h2>
            <p className="section-subtitle">
              Hand-picked verified PGs, hostels, and apartments with zero brokerage.
            </p>
          </div>
          <Link to="/accommodation" className="btn btn-outline">
            View All Stays &rarr;
          </Link>
        </div>

        <div className="cards-grid">
          {featuredStays.map((stay) => (
            <StayCard key={stay.id} stay={stay} />
          ))}
        </div>
      </section>

      {/* Popular Homemade Food Section */}
      <section className="section-container bg-light-section">
        <div className="section-header">
          <div>
            <div className="section-tag text-orange">FRESH & HYGIENIC</div>
            <h2 className="section-title">Fresh Homemade Food Near You</h2>
            <p className="section-subtitle">
              Cooked with motherly care by local home cooks, housewives, and senior citizens.
            </p>
          </div>
          <Link to="/food" className="btn btn-outline">
            View Food Menu &rarr;
          </Link>
        </div>

        <div className="cards-grid">
          {featuredFoods.map((food) => (
            <FoodCard key={food.id} food={food} />
          ))}
        </div>
      </section>

      {/* How StayBite Works Section */}
      <section className="section-container">
        <div className="text-center max-w-700 mx-auto">
          <div className="section-tag">SIMPLE 3-STEP PROCESS</div>
          <h2 className="section-title">How StayBite Works</h2>
          <p className="section-subtitle">
            Say goodbye to expensive brokers and unhealthy hotel junk food. Everything is designed to be simple and transparent.
          </p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number-badge">1</div>
            <div className="step-icon-box">
              <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>
            <h3 className="step-title">Search & Filter</h3>
            <p className="step-desc">
              Search by your college or office location, budget, dietary choices (veg/non-veg), or accommodation type (PG, single room, flat).
            </p>
          </div>

          <div className="step-card">
            <div className="step-number-badge">2</div>
            <div className="step-icon-box">
              <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
              </svg>
            </div>
            <h3 className="step-title">Connect & Book</h3>
            <p className="step-desc">
              Send a zero-brokerage booking request directly to the property owner, or order fresh lunch and dinner boxes with customized spice levels.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number-badge">3</div>
            <div className="step-icon-box">
              <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M3 10.5L12 3L21 10.5V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V10.5Z" />
              </svg>
            </div>
            <h3 className="step-title">Feel at Home</h3>
            <p className="step-desc">
              Move into your cozy room and enjoy delicious, nutritious home-cooked meals every day while focusing on your studies or career.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="section-container bg-navy-banner">
        <div className="benefits-inner">
          <div className="benefits-header text-center">
            <div className="section-tag text-teal">WHY CHOOSE STAYBITE</div>
            <h2 className="section-title text-white">Created with Empathy for You</h2>
            <p className="section-subtitle text-light">
              Relocating to a new city is tough. We solve the two biggest hurdles: a safe roof and genuine homemade food.
            </p>
          </div>

          <div className="benefits-grid">
            <div className="benefit-item">
              <div className="benefit-icon">🛡️</div>
              <h4 className="benefit-title">Zero Brokerage & Verified</h4>
              <p className="benefit-text">Every property is physically verified with zero hidden commissions or fake broker demands.</p>
            </div>

            <div className="benefit-item">
              <div className="benefit-icon">🍲</div>
              <h4 className="benefit-title">Authentic Maa Ke Haath Ka Khana</h4>
              <p className="benefit-text">Prepared with pure oils and natural ingredients by local families and experienced home chefs.</p>
            </div>

            <div className="benefit-item">
              <div className="benefit-icon">💰</div>
              <h4 className="benefit-title">Student & Budget Friendly</h4>
              <p className="benefit-text">Affordable monthly rents and pocket-friendly thalis starting at just ₹65.</p>
            </div>

            <div className="benefit-item">
              <div className="benefit-icon">🤝</div>
              <h4 className="benefit-title">Direct Host Communication</h4>
              <p className="benefit-text">Directly connect with property owners and home cooks for special dietary requests or room preferences.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Dual CTA Partner Section */}
      <section className="section-container">
        <div className="partner-dual-grid">
          {/* Join as Home Cook */}
          <div className="partner-cta-card partner-cta-cook">
            <div className="partner-tag">EMPOWERING HOME CHEFS</div>
            <h3 className="partner-title">Turn Your Cooking Passion into Income</h3>
            <p className="partner-desc">
              Are you a housewife, home cook, or senior citizen who loves cooking? Sell your delicious meals to nearby students and working professionals.
            </p>
            <ul className="partner-perks">
              <li>✓ Flexible cooking timings</li>
              <li>✓ You decide your daily menu & prices</li>
              <li>✓ Direct orders from verified neighborhood diners</li>
            </ul>
            <Link to="/register?role=Home+Cook" className="btn btn-primary mt-3">
              Join as a Home Cook &rarr;
            </Link>
          </div>

          {/* Register as Property Owner */}
          <div className="partner-cta-card partner-cta-owner">
            <div className="partner-tag">FOR PROPERTY OWNERS</div>
            <h3 className="partner-title">List Your PG, Hostel, or Rental Rooms</h3>
            <p className="partner-desc">
              Have vacant rooms, an apartment, or a PG hostel? Reach verified tenants directly without paying high agent commissions.
            </p>
            <ul className="partner-perks">
              <li>✓ Zero broker fees or commission cuts</li>
              <li>✓ Verified tenant profiles and booking requests</li>
              <li>✓ Manage your rooms and availability easily</li>
            </ul>
            <Link to="/register?role=Property+Owner" className="btn btn-teal mt-3">
              Register as Property Owner &rarr;
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
