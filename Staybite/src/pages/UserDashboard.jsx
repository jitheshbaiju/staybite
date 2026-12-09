import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'

export default function UserDashboard() {
  const { currentUser, updateProfile, logout } = useAuth()
  const isAdmin = currentUser?.role === 'Admin'
  const { stayBookings, foodOrders, cart, stayCart, showToast } = useApp()
  const navigate = useNavigate()

  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(currentUser?.name || '')
  const [phone, setPhone] = useState(currentUser?.phone || '')
  const [bio, setBio] = useState(currentUser?.bio || '')

  const myBookings = stayBookings.filter(
    (b) => b.customerEmail === currentUser?.email || b.customerName === currentUser?.name
  )
  const myOrders = foodOrders.filter(
    (o) => o.customerEmail === currentUser?.email || o.customerName === currentUser?.name
  )

  const handleProfileSave = async (e) => {
    e.preventDefault()
    try {
      await updateProfile({ name, phone, bio })
      setIsEditing(false)
      showToast('Profile information updated successfully!')
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="page-container dashboard-page">
      {/* Welcome Banner */}
      <div className="dashboard-welcome-banner">
        <div className="dashboard-welcome-text">
          <span className="role-tag-pill">{currentUser?.role || 'Customer'}</span>
          <h1 className="welcome-name">Hello, {currentUser?.name}!</h1>
          <p className="welcome-sub">
            Welcome to your StayBite portal. Manage your accommodation reservations, food orders, and profile.
          </p>
        </div>
        <div className="dashboard-actions-header">
          <button type="button" className="btn btn-outline" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="dashboard-stats-grid">
        <div className="dash-stat-card">
          <div className="dash-stat-icon bg-navy-light">🏠</div>
          <div>
            <span className="dash-stat-number">{myBookings.length}</span>
            <span className="dash-stat-label">Stay Bookings</span>
          </div>
        </div>

        <div className="dash-stat-card">
          <div className="dash-stat-icon bg-orange-light">🍲</div>
          <div>
            <span className="dash-stat-number">{myOrders.length}</span>
            <span className="dash-stat-label">Food Orders</span>
          </div>
        </div>

        <div className="dash-stat-card">
          <div className="dash-stat-icon bg-teal-light">🛒</div>
          <div>
            <span className="dash-stat-number">{cart.length + stayCart.length}</span>
            <span className="dash-stat-label">Cart Items</span>
          </div>
        </div>
      </div>

      {/* Role specific banner if Cook or Owner */}
      {currentUser?.role === 'Home Cook' && (
        <div className="role-switch-banner bg-orange-banner">
          <div>
            <h4>You are registered as a Home Cook!</h4>
            <p>Access your kitchen dashboard to manage your menu dishes and accept food orders.</p>
          </div>
          <Link to="/cook-dashboard" className="btn btn-primary">
            Open Cook Dashboard &rarr;
          </Link>
        </div>
      )}

      {currentUser?.role === 'Property Owner' && (
        <div className="role-switch-banner bg-teal-banner">
          <div>
            <h4>You are registered as a Property Owner!</h4>
            <p>Manage your listed PGs, hostels, flats, and respond to incoming booking requests.</p>
          </div>
          <Link to="/owner-dashboard" className="btn btn-teal">
            Open Owner Dashboard &rarr;
          </Link>
        </div>
      )}

      {currentUser?.role === 'Admin' && (
        <div className="role-switch-banner bg-navy-banner">
          <div>
            <h4 className="text-white">Platform Administrator Access</h4>
            <p className="text-light">Manage all users, stay listings, food listings, and demo data.</p>
          </div>
          <Link to="/admin-dashboard" className="btn btn-primary">
            Open Admin Dashboard &rarr;
          </Link>
        </div>
      )}

      <div className="dashboard-main-grid">
        {/* Left: Profile Card */}
        <div className="dashboard-profile-card">
          <div className="profile-card-header">
            <h3 className="section-card-title">Profile Information</h3>
            {!isEditing && !isAdmin && (
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => setIsEditing(true)}
              >
                Edit Profile
              </button>
            )}
          </div>

          {isEditing && !isAdmin ? (
            <form onSubmit={handleProfileSave} className="profile-edit-form">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Contact Phone</label>
                <input
                  type="tel"
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">About / Bio</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell hosts about your study / work"
                ></textarea>
              </div>

              <div className="form-actions-row">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-details-view">
              <div className="profile-avatar-row">
                <div className="profile-avatar-big">
                  {currentUser?.name?.charAt(0) || 'U'}
                </div>
                <div>
                  <h4 className="profile-name-big">{currentUser?.name}</h4>
                  <span className="role-tag-pill">{currentUser?.role}</span>
                </div>
              </div>

              <div className="profile-info-list">
                <div className="info-item">
                  <span className="info-key">Email:</span>
                  <span className="info-val">{currentUser?.email}</span>
                </div>
                <div className="info-item">
                  <span className="info-key">Phone:</span>
                  <span className="info-val">{currentUser?.phone || 'Not added'}</span>
                </div>
                <div className="info-item">
                  <span className="info-key">Member Since:</span>
                  <span className="info-val">{currentUser?.createdAt || '2026-01-01'}</span>
                </div>
                {currentUser?.bio && (
                  <div className="info-item bio-item">
                    <span className="info-key">Bio:</span>
                    <span className="info-val">{currentUser.bio}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: Quick Links & Recent Overview */}
        <div className="dashboard-activity-panel">
          <div className="activity-card mb-3">
            <div className="activity-card-header">
              <h3 className="section-card-title">Recent Accommodation Bookings</h3>
              <Link to="/my-bookings-orders" className="view-all-link">
                View All &rarr;
              </Link>
            </div>
            {myBookings.length > 0 ? (
              <div className="recent-list">
                {myBookings.slice(0, 2).map((bk) => (
                  <div key={bk.id} className="recent-item-card">
                    <div>
                      <h4 className="recent-item-title">{bk.stayName}</h4>
                      <p className="recent-item-sub">Check-in: {bk.checkInDate} • {bk.duration}</p>
                    </div>
                    <div>
                      <span className={`badge-status-${bk.status.toLowerCase()}`}>
                        {bk.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-subtext">No stay bookings yet. <Link to="/accommodation">Find a stay</Link></p>
            )}
          </div>

          <div className="activity-card">
            <div className="activity-card-header">
              <h3 className="section-card-title">Recent Homemade Food Orders</h3>
              <Link to="/my-bookings-orders" className="view-all-link">
                View All &rarr;
              </Link>
            </div>
            {myOrders.length > 0 ? (
              <div className="recent-list">
                {myOrders.slice(0, 2).map((ord) => (
                  <div key={ord.id} className="recent-item-card">
                    <div>
                      <h4 className="recent-item-title">Order #{ord.id}</h4>
                      <p className="recent-item-sub">
                        {ord.items?.length || 1} items • ₹{ord.totalAmount}
                      </p>
                    </div>
                    <div>
                      <span className={`badge-status-${ord.status.toLowerCase()}`}>
                        {ord.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-subtext">No food orders yet. <Link to="/food">Order homemade food</Link></p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
