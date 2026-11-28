import { Link } from 'react-router-dom'

export default function About() {
  return (
    <div className="page-container about-page">
      {/* Hero Header */}
      <div className="page-header-banner text-center max-w-800 mx-auto">
        <div className="section-tag text-teal">OUR MISSION & PURPOSE</div>
        <h1 className="page-title">Making Living in a New City Feel Like Home</h1>
        <p className="page-desc">
          <strong>StayBite</strong> was created to address the two most stressful challenges faced by students and working professionals: finding honest, affordable accommodation and eating wholesome, hygienic homemade food.
        </p>
      </div>

      {/* Story & Problem Section */}
      <section className="about-story-section mt-4">
        <div className="about-story-grid">
          <div className="about-text-content">
            <span className="section-tag">THE PROBLEM WE SOLVE</span>
            <h2 className="section-heading-dark">No More Brokerage Exploitation & Unhealthy Fast Food</h2>
            <p>
              Every year, millions of students move to cities like Bangalore, Mumbai, Pune, and Delhi for college and jobs. Almost immediately, they encounter high brokerage fees, misleading property photos, and unsafe agreements.
            </p>
            <p>
              Worse still, living away from family forces young people to eat oily, preservative-laden food from commercial restaurants day in and day out—leading to health issues, weight gain, and homesickness.
            </p>
            <p>
              Meanwhile, thousands of passionate home cooks, housewives, and senior citizens cook nutritious meals daily but lack a modern digital platform to earn an honest living. Property owners with vacant rooms lose money to middleman agents.
            </p>
            <div className="quote-box-accent">
              "StayBite bridges this gap by bringing verified affordable stays and motherly homemade bites into one unified, transparent platform."
            </div>
          </div>

          <div className="about-stats-showcase">
            <div className="showcase-card bg-navy-card">
              <span className="showcase-num">0%</span>
              <span className="showcase-title">Brokerage Fees</span>
              <p className="showcase-desc">Direct contact between property owners and prospective tenants.</p>
            </div>

            <div className="showcase-card bg-orange-card">
              <span className="showcase-num">100%</span>
              <span className="showcase-title">Hygienic Home Cooks</span>
              <p className="showcase-desc">Cooked in clean residential kitchens with less oil and no tasting chemicals.</p>
            </div>

            <div className="showcase-card bg-teal-card">
              <span className="showcase-num">3x</span>
              <span className="showcase-title">Cost Savings</span>
              <p className="showcase-desc">Affordable shared accommodations and delicious thalis starting at ₹65.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision Cards */}
      <section className="mission-vision-section mt-5">
        <div className="mission-vision-grid">
          <div className="mv-card">
            <div className="mv-icon bg-navy-light">🎯</div>
            <h3 className="mv-title">Our Mission</h3>
            <p className="mv-text">
              To provide accessible, transparent, and affordable living ecosystems for students and workforce migrants while fostering local home entrepreneurship for housewives and independent landlords.
            </p>
          </div>

          <div className="mv-card">
            <div className="mv-icon bg-teal-light">👁️</div>
            <h3 className="mv-title">Our Vision</h3>
            <p className="mv-text">
              To build India's most trusted community-driven hospitality network where no student sleeps hungry or pays exorbitant agent brokerage ever again.
            </p>
          </div>
        </div>
      </section>

      {/* Dual Benefits Breakdown */}
      <section className="benefits-breakdown-section mt-5">
        <div className="text-center mb-4">
          <div className="section-tag">MUTUAL EMPOWERMENT</div>
          <h2 className="section-title">Who Benefits from StayBite?</h2>
        </div>

        <div className="benefits-two-column-grid">
          {/* For Tenants & Diners */}
          <div className="benefit-col-card">
            <div className="col-header bg-navy-soft">
              <h3>For Students & Working Professionals</h3>
            </div>
            <ul className="benefit-bullet-list">
              <li>
                <strong>Zero Agent Brokerage:</strong> Connect directly with hosts without losing 1 month's rent in agent commission.
              </li>
              <li>
                <strong>Verified Listings:</strong> Real photos, genuine amenities, and transparent pricing.
              </li>
              <li>
                <strong>Authentic Home Meals:</strong> Wholesome meals from local kitchens tailored to north, south, and regional palates.
              </li>
              <li>
                <strong>Community & Safety:</strong> Find vetted flatmates, roommates, and safe student-friendly localities.
              </li>
            </ul>
          </div>

          {/* For Hosts & Cooks */}
          <div className="benefit-col-card">
            <div className="col-header bg-teal-soft">
              <h3>For Home Cooks & Property Owners</h3>
            </div>
            <ul className="benefit-bullet-list">
              <li>
                <strong>Financial Independence for Home Cooks:</strong> Housewives and senior citizens earn respectable incomes from home without restaurant overheads.
              </li>
              <li>
                <strong>Consistent Occupancy:</strong> Property owners fill rooms faster with verified students and IT professionals.
              </li>
              <li>
                <strong>Full Control:</strong> Hosts decide their own house rules, rents, menus, and available daily meal portions.
              </li>
              <li>
                <strong>No Platform Middlemen:</strong> Direct customer requests and instant notifications.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* College Project Disclaimer / Note */}
      <section className="academic-badge-section mt-5">
        <div className="academic-card text-center">
          <span className="academic-tag">FINAL YEAR ENGINEERING / MCA CAPSTONE PROJECT</span>
          <h3>Designed & Developed for StayBite</h3>
          <p>
            This web application is built strictly as a full-featured frontend prototype demonstrating responsive UI/UX, state persistence with localStorage, modular React component architecture, and Context API workflows.
          </p>
          <div className="mt-3">
            <Link to="/accommodation" className="btn btn-primary mr-2">
              Explore Stays
            </Link>
            <Link to="/food" className="btn btn-outline">
              Order Food
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
