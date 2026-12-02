import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Footer() {
  const { isAuthenticated } = useAuth()
  return (
    <footer className="footer-wrapper">
      <div className="footer-top-container">
        <div className="footer-grid">
          {/* Brand & Mission Column */}
          <div className="footer-col footer-col-brand">
            <div className="footer-brand">
              <div className="brand-logo-badge">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 10.5L12 3L21 10.5V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V10.5Z" />
                  <path d="M9 15V18" />
                  <path d="M15 15V18" />
                  <path d="M12 13V18" />
                </svg>
              </div>
              <span className="brand-title text-white">
                Stay<span className="brand-highlight">Bite</span>
              </span>
            </div>
            <p className="footer-tagline">Affordable stays. Homemade bites.</p>
            <p className="footer-desc">
              Empowering students, professionals, and newcomers to find verified affordable accommodation and hygienic, healthy home-cooked meals—all on one convenient platform.
            </p>
            <div className="footer-social-links">
              <a href="#social" className="social-icon-btn" aria-label="Twitter">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path>
                </svg>
              </a>
              <a href="#social" className="social-icon-btn" aria-label="Instagram">
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>
              <a href="#social" className="social-icon-btn" aria-label="LinkedIn">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                  <rect x="2" y="9" width="4" height="12"></rect>
                  <circle cx="4" cy="4" r="2"></circle>
                </svg>
              </a>
              <a href="#social" className="social-icon-btn" aria-label="YouTube">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
                  <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="#fff"></polygon>
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="footer-col">
            <h4 className="footer-title">Quick Explore</h4>
            <ul className="footer-links-list">
              <li><Link to="/">Home Page</Link></li>
              <li><Link to="/accommodation">Find Accommodation</Link></li>
              <li><Link to="/food">Order Homemade Food</Link></li>
              <li><Link to="/about">About Our Mission</Link></li>
              <li><Link to="/contact">Contact Support</Link></li>
              {isAuthenticated && <li><Link to="/cart">View My Cart</Link></li>}
            </ul>
          </div>

          {/* User Portals Column */}
          <div className="footer-col">
            <h4 className="footer-title">Portals & Roles</h4>
            <ul className="footer-links-list">
              <li><Link to="/login">Account Login</Link></li>
              <li><Link to="/register">Create Free Account</Link></li>
              <li><Link to="/register?role=Home+Cook">Join as a Home Cook</Link></li>
              <li><Link to="/register?role=Property+Owner">List Your Property</Link></li>
              <li><Link to="/my-bookings-orders">My Orders & Bookings</Link></li>
              <li><Link to="/admin-dashboard">Admin Management Portal</Link></li>
            </ul>
          </div>

          {/* Contact Details Column */}
          <div className="footer-col">
            <h4 className="footer-title">Contact & Help</h4>
            <div className="footer-contact-item">
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span>100 Feet Road, Koramangala, Bangalore – 560034</span>
            </div>
            <div className="footer-contact-item">
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
              </svg>
              <span>+91 80 4123 4567 / +91 98765 00000</span>
            </div>
            <div className="footer-contact-item">
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
              <span>support@staybite.in</span>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom-bar">
        <div className="footer-bottom-container">
          <p className="copyright-text">
            &copy; 2026 StayBite Inc. All rights reserved.
          </p>
          <div className="footer-bottom-links">
            <a href="#privacy">Privacy Policy</a>
            <span>•</span>
            <a href="#terms">Terms of Service</a>
            <span>•</span>
            <a href="#safety">Trust & Safety</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
