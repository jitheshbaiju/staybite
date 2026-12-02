import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'

export default function Navbar() {
  const { currentUser, logout } = useAuth()
  const { cart, stayCart } = useApp()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)
  const navigate = useNavigate()

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0) + stayCart.length

  const handleLogout = () => {
    logout()
    setUserDropdownOpen(false)
    setMobileMenuOpen(false)
    navigate('/login')
  }

  const closeAllMenus = () => {
    setMobileMenuOpen(false)
    setUserDropdownOpen(false)
  }

  return (
    <header className="navbar-header">
      <div className="navbar-container">
        {/* Brand Logo & Name (Left Side) */}
        <Link to="/" className="navbar-brand" onClick={closeAllMenus}>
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
          <div className="brand-text-container">
            <span className="brand-title">
              Stay<span className="brand-highlight">Bite</span>
            </span>
            <span className="brand-tagline-mini">Affordable Stays. Homemade Bites.</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="navbar-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            Home
          </NavLink>
          <NavLink
            to="/accommodation"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            Find Stays
          </NavLink>
          <NavLink
            to="/food"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            Homemade Food
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            About Us
          </NavLink>
          <NavLink
            to="/contact"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            Contact
          </NavLink>
        </nav>

        {/* Right Section: Cart & Auth */}
        <div className="navbar-actions">
          {/* Cart Icon (Visible only when logged in) */}
          {currentUser && (
            <Link
              to="/cart"
              className="cart-btn"
              title="View Cart"
              onClick={closeAllMenus}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
          )}

          {/* User Profile or Login/Register */}
          {currentUser ? (
            <div className="user-menu-wrapper">
              <button
                type="button"
                className="user-profile-trigger"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                aria-expanded={userDropdownOpen}
              >
                <div className="user-avatar-circle">
                  {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="user-details-mini">
                  <span className="user-name-short">{currentUser.name.split(' ')[0]}</span>
                  <span className="user-role-badge">{currentUser.role}</span>
                </div>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`chevron-icon ${userDropdownOpen ? 'rotate' : ''}`}
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>

              {userDropdownOpen && (
                <div className="dropdown-card">
                  <div className="dropdown-header">
                    <p className="dropdown-user-name">{currentUser.name}</p>
                    <p className="dropdown-user-email">{currentUser.email}</p>
                    <span className="role-tag-pill">{currentUser.role}</span>
                  </div>
                  <hr className="dropdown-divider" />
                  <Link
                    to="/dashboard"
                    className="dropdown-item"
                    onClick={closeAllMenus}
                  >
                    User Dashboard
                  </Link>
                  <Link
                    to="/my-bookings-orders"
                    className="dropdown-item"
                    onClick={closeAllMenus}
                  >
                    My Bookings & Orders
                  </Link>
                  <Link
                    to="/chat"
                    className="dropdown-item"
                    onClick={closeAllMenus}
                  >
                    💬 Messages & Host Chat
                  </Link>

                  {/* Role Specific Quick Access */}
                  {currentUser.role === 'Home Cook' && (
                    <Link
                      to="/cook-dashboard"
                      className="dropdown-item role-special-item"
                      onClick={closeAllMenus}
                    >
                      Cook Kitchen Dashboard
                    </Link>
                  )}
                  {currentUser.role === 'Property Owner' && (
                    <Link
                      to="/owner-dashboard"
                      className="dropdown-item role-special-item"
                      onClick={closeAllMenus}
                    >
                      Owner Property Dashboard
                    </Link>
                  )}
                  {currentUser.role === 'Admin' && (
                    <Link
                      to="/admin-dashboard"
                      className="dropdown-item role-special-item"
                      onClick={closeAllMenus}
                    >
                      Admin Dashboard
                    </Link>
                  )}

                  <hr className="dropdown-divider" />
                  <button
                    type="button"
                    className="dropdown-item text-danger"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons-group">
              <Link to="/login" className="btn btn-outline" onClick={closeAllMenus}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary" onClick={closeAllMenus}>
                Register
              </Link>
            </div>
          )}

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            className={`hamburger-toggle ${mobileMenuOpen ? 'is-active' : ''}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-menu-drawer">
          <nav className="mobile-nav-list">
            <Link to="/" className="mobile-nav-item" onClick={closeAllMenus}>
              Home
            </Link>
            <Link to="/accommodation" className="mobile-nav-item" onClick={closeAllMenus}>
              Find Stays
            </Link>
            <Link to="/food" className="mobile-nav-item" onClick={closeAllMenus}>
              Homemade Food
            </Link>
            <Link to="/about" className="mobile-nav-item" onClick={closeAllMenus}>
              About Us
            </Link>
            <Link to="/contact" className="mobile-nav-item" onClick={closeAllMenus}>
              Contact
            </Link>

            {currentUser ? (
              <div className="mobile-user-section">
                <div className="mobile-user-info">
                  <span className="mobile-user-greeting">Logged in as {currentUser.name}</span>
                  <span className="role-tag-pill">{currentUser.role}</span>
                </div>
                <Link to="/cart" className="mobile-nav-item" onClick={closeAllMenus}>
                  Shopping Cart ({cartCount})
                </Link>
                <Link to="/dashboard" className="mobile-nav-item" onClick={closeAllMenus}>
                  User Dashboard
                </Link>
                <Link to="/my-bookings-orders" className="mobile-nav-item" onClick={closeAllMenus}>
                  My Bookings & Orders
                </Link>
                <Link to="/chat" className="mobile-nav-item" onClick={closeAllMenus}>
                  💬 Messages & Host Chat
                </Link>
                {currentUser.role === 'Home Cook' && (
                  <Link to="/cook-dashboard" className="mobile-nav-item role-special-item" onClick={closeAllMenus}>
                    Home Cook Dashboard
                  </Link>
                )}
                {currentUser.role === 'Property Owner' && (
                  <Link to="/owner-dashboard" className="mobile-nav-item role-special-item" onClick={closeAllMenus}>
                    Property Owner Dashboard
                  </Link>
                )}
                {currentUser.role === 'Admin' && (
                  <Link to="/admin-dashboard" className="mobile-nav-item role-special-item" onClick={closeAllMenus}>
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  className="btn btn-outline text-danger w-full mt-2"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="mobile-auth-section">
                <div className="mobile-auth-btns">
                  <Link to="/login" className="btn btn-outline w-full" onClick={closeAllMenus}>
                    Login
                  </Link>
                  <Link to="/register" className="btn btn-primary w-full" onClick={closeAllMenus}>
                    Register
                  </Link>
                </div>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
