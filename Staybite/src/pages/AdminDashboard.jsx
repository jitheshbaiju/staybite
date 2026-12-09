import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import { apiRequest } from '../services/api'

/* ── tiny helpers ───────────────────────────────────────────────── */
function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="admin-modal-overlay" onClick={onCancel}>
      <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
        <p className="admin-modal-msg">⚠️ {message}</p>
        <div className="admin-modal-actions">
          <button type="button" className="btn btn-sm btn-outline" onClick={onCancel}>Cancel</button>
          <button type="button" className="btn btn-sm btn-danger" onClick={onConfirm}>Yes, Delete</button>
        </div>
      </div>
    </div>
  )
}

/* ── Main Admin Dashboard ────────────────────────────────────────── */
export default function AdminDashboard() {
  const { users, adminDeleteUser, refreshUsers } = useAuth()
  const {
    stays,
    foods,
    stayBookings,
    foodOrders,
    deleteStay,
    deleteFood,
    deleteStayBooking,
    deleteFoodOrder,
    refreshData,
    showToast,
  } = useApp()

  const [activeTab, setActiveTab] = useState('overview')

  // Modal state
  const [confirmDelete, setConfirmDelete] = useState(null) // { type, id, label }
  const [feedbackItems, setFeedbackItems] = useState(null)
  const [feedbackError, setFeedbackError] = useState('')

  // Filter helpers
  const customers = users.filter((u) => u.role === 'Customer')
  const cooks = users.filter((u) => u.role === 'Home Cook')
  const owners = users.filter((u) => u.role === 'Property Owner')

  // Metrics
  const totalUsers = users.length
  const totalCooks = cooks.length
  const totalOwners = owners.length
  const totalStays = stays.length
  const totalFoods = foods.length
  const totalBookings = stayBookings.length
  const totalOrders = foodOrders.length
  const totalFeedback = feedbackItems?.length || 0

  useEffect(() => {
    if (activeTab !== 'feedback') return
    let active = true
    apiRequest('/feedback/')
      .then((items) => {
        if (active) setFeedbackItems(Array.isArray(items) ? items : [])
      })
      .catch((err) => {
        if (active) {
          const message = err.message || 'Could not load complaints and feedback.'
          setFeedbackError(message)
          showToast(message, 'error')
        }
      })
    return () => {
      active = false
    }
  }, [activeTab, showToast])

  /* ── Delete handlers ── */
  const requestDelete = (type, id, label) => setConfirmDelete({ type, id, label })

  const executeDelete = async () => {
    if (!confirmDelete) return
    const { type, id, label } = confirmDelete
    try {
      if (type === 'user') await adminDeleteUser(id)
      if (type === 'stay') await deleteStay(id)
      if (type === 'food') await deleteFood(id)
      if (type === 'booking') await deleteStayBooking(id)
      if (type === 'order') await deleteFoodOrder(id)
      if (type === 'feedback') {
        await apiRequest(`/feedback/${id}/`, { method: 'DELETE' })
        setFeedbackItems((prev) => prev.filter((item) => item.id !== id))
      }
      showToast(`"${label}" has been removed.`, 'success')
    } catch (err) {
      showToast(err.message || `Failed to delete "${label}".`, 'error')
    } finally {
      setConfirmDelete(null)
    }
  }

  /* ── User sub-tab (customers / cooks / owners) ── */
  const [userSubTab, setUserSubTab] = useState('all')
  const displayedUsers =
    userSubTab === 'cooks' ? cooks :
    userSubTab === 'owners' ? owners :
    userSubTab === 'customers' ? customers :
    users

  return (
    <div className="page-container admin-dashboard-page">

      {/* Modals */}
      {confirmDelete && (
        <ConfirmModal
          message={`Are you sure you want to permanently delete "${confirmDelete.label}"?`}
          onConfirm={executeDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}

      {/* Banner */}
      <div className="dashboard-welcome-banner bg-navy-banner">
        <div>
          <span className="role-tag-pill">Admin Portal</span>
          <h1 className="welcome-name text-white">StayBite System Administration</h1>
          <p className="welcome-sub text-light">
            Review and remove registered users, listings, bookings, orders, complaints, and feedback.
          </p>
        </div>
        <div>
          <button
            type="button"
            className="btn btn-demo-reset"
            onClick={() => {
              refreshData()
              refreshUsers()
            }}
            title="Sync latest database records"
          >
            Sync Database
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="admin-metrics-grid mt-4">
        {[
          { val: totalUsers,    label: 'Registered Users',    color: 'text-navy',   tab: 'users'    },
          { val: totalCooks,    label: 'Home Cooks',          color: 'text-orange',  tab: 'users'    },
          { val: totalOwners,   label: 'Property Owners',     color: 'text-teal',   tab: 'users'    },
          { val: totalStays,    label: 'Stay Properties',     color: 'text-navy',   tab: 'stays'    },
          { val: totalFoods,    label: 'Food Menu Dishes',    color: 'text-orange',  tab: 'foods'    },
          { val: totalBookings, label: 'Total Bookings',      color: 'text-teal',   tab: 'bookings' },
          { val: totalOrders,   label: 'Total Food Orders',   color: 'text-navy',   tab: 'orders'   },
        ].map(({ val, label, color, tab }) => (
          <div key={label} className="admin-metric-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab(tab)} title={`View ${label}`}>
            <span className={`metric-val ${color}`}>{val}</span>
            <span className="metric-title">{label}</span>
          </div>
        ))}
      </div>

      {/* Admin Tabs */}
      <div className="tabs-toggle-container mt-4">
        {[
          { id: 'overview',  icon: '📊', label: 'Overview' },
          { id: 'users',     icon: '👥', label: `Users (${totalUsers})` },
          { id: 'stays',     icon: '🏠', label: `Stays (${totalStays})` },
          { id: 'foods',     icon: '🍲', label: `Food (${totalFoods})` },
          { id: 'bookings',  icon: '📋', label: `Bookings (${totalBookings})` },
          { id: 'orders',    icon: '🛵', label: `Orders (${totalOrders})` },
          { id: 'feedback',  icon: '💬', label: `Complaints & Feedback (${totalFeedback})` },
        ].map(({ id, icon, label }) => (
          <button
            key={id}
            type="button"
            className={`tab-toggle-btn ${activeTab === id ? 'active' : ''}`}
            onClick={() => {
              if (id === 'feedback' && activeTab !== id) {
                setFeedbackItems(null)
                setFeedbackError('')
              }
              setActiveTab(id)
            }}
          >
            {icon} {label}
          </button>
        ))}
      </div>

      {/* ── Tab: Overview ── */}
      {activeTab === 'overview' && (
        <div className="admin-overview-grid mt-3">
          <div className="overview-card">
            <h3 className="section-card-title">Platform Health &amp; Quick Stats</h3>
            <ul className="admin-checklist mt-2">
              <li>✓ Django REST API &amp; Database Connected</li>
              <li>✓ JWT Authentication &amp; Role-Based Access Active</li>
              <li>✓ Zero Brokerage Booking Engine Online</li>
              <li>✓ Home Cook Order Management Active</li>
              <li>✓ Responsive Layout across Mobile, Tablet, and Desktop</li>
              <li>✓ Administrator access is limited to viewing and deleting records</li>
            </ul>
          </div>
          <div className="overview-card">
            <h3 className="section-card-title">Recent System Activity</h3>
            <div className="activity-mini-feed mt-2">
              <div className="feed-item">
                <span className="feed-dot bg-success" />
                <span>Latest Booking: <strong>#{stayBookings[0]?.id || 'N/A'}</strong> ({stayBookings[0]?.stayName || 'None'})</span>
              </div>
              <div className="feed-item">
                <span className="feed-dot bg-orange" />
                <span>Latest Food Order: <strong>#{foodOrders[0]?.id || 'N/A'}</strong> (₹{foodOrders[0]?.totalAmount || 0})</span>
              </div>
              <div className="feed-item">
                <span className="feed-dot bg-teal" />
                <span>Total Registered Accounts: <strong>{users.length}</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab: Users Management ── */}
      {activeTab === 'users' && (
        <div className="mt-3">
          {/* Sub-filter buttons */}
          <div className="admin-subfilter-bar mb-3">
            {[
              { id: 'all',       label: `All Users (${users.length})` },
              { id: 'customers', label: `Customers (${customers.length})` },
              { id: 'cooks',     label: `Home Cooks (${cooks.length})` },
              { id: 'owners',    label: `Property Owners (${owners.length})` },
            ].map(({ id, label }) => (
              <button
                key={id}
                type="button"
                className={`admin-subfilter-btn ${userSubTab === id ? 'active' : ''}`}
                onClick={() => setUserSubTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="dashboard-table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Profile Details</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedUsers.map((u, idx) => (
                  <tr key={u.id}>
                    <td className="text-muted small">{idx + 1}</td>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td>{u.phone || '—'}</td>
                    <td><span className="role-tag-pill">{u.role}</span></td>
                    <td>
                      {[u.kitchenName, u.businessName, u.location, u.bio].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td className="text-muted small">{u.createdAt || '—'}</td>
                    <td>
                      <div className="admin-action-btns">
                        {u.role !== 'Admin' && (
                          <button
                            type="button"
                            className="btn btn-xs btn-outline text-danger"
                            onClick={() => requestDelete('user', u.id, u.name)}
                            title="Remove user"
                          >
                            🗑️ Remove
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {displayedUsers.length === 0 && (
              <p className="admin-empty-note">No users in this category.</p>
            )}
          </div>
        </div>
      )}

      {/* ── Tab: Stays Management ── */}
      {activeTab === 'stays' && (
        <div className="dashboard-table-wrapper mt-3">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Property Name</th>
                <th>Location</th>
                <th>Type / Gender</th>
                <th>Rent (₹/mo)</th>
                <th>Owner</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {stays.map((s, idx) => (
                <tr key={s.id}>
                  <td className="text-muted small">{idx + 1}</td>
                  <td><strong>{s.name}</strong><div className="text-muted small">{s.id}</div></td>
                  <td>{s.location}</td>
                  <td>{s.type} · {s.gender}</td>
                  <td className="font-bold text-navy">₹{s.rent?.toLocaleString()}</td>
                  <td>
                    {s.owner?.name}
                    <div className="text-muted small">{s.owner?.email}</div>
                    <div className="text-muted small">{s.owner?.phone}</div>
                  </td>
                  <td>
                    <div className="admin-action-btns">
                      <button
                        type="button"
                        className="btn btn-xs btn-outline text-danger"
                        onClick={() => requestDelete('stay', s.id, s.name)}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {stays.length === 0 && <p className="admin-empty-note">No stay properties listed.</p>}
        </div>
      )}

      {/* ── Tab: Foods Management ── */}
      {activeTab === 'foods' && (
        <div className="dashboard-table-wrapper mt-3">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Dish Name</th>
                <th>Category</th>
                <th>Diet</th>
                <th>Price (₹)</th>
                <th>Qty</th>
                <th>Home Cook</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {foods.map((f, idx) => (
                <tr key={f.id}>
                  <td className="text-muted small">{idx + 1}</td>
                  <td><strong>{f.name}</strong><div className="text-muted small">{f.id}</div></td>
                  <td>{f.category}</td>
                  <td>
                    <span className={`badge-diet ${f.foodType === 'Vegetarian' ? 'badge-veg' : 'badge-nonveg'}`}>
                      {f.foodType}
                    </span>
                  </td>
                  <td className="font-bold text-navy">₹{f.price}</td>
                  <td>{f.availableQuantity ?? '—'}</td>
                  <td>
                    {f.cook?.name}
                    <div className="text-muted small">{f.cook?.email}</div>
                    <div className="text-muted small">{f.cook?.phone}</div>
                    <div className="text-muted small">{f.cook?.location}</div>
                  </td>
                  <td>
                    <div className="admin-action-btns">
                      <button
                        type="button"
                        className="btn btn-xs btn-outline text-danger"
                        onClick={() => requestDelete('food', f.id, f.name)}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {foods.length === 0 && <p className="admin-empty-note">No food dishes listed.</p>}
        </div>
      )}

      {/* ── Tab: Bookings Oversight ── */}
      {activeTab === 'bookings' && (
        <div className="dashboard-table-wrapper mt-3">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Property</th>
                <th>Tenant Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Owner Email</th>
                <th>Check-in</th>
                <th>Duration</th>
                <th>Special Request</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {stayBookings.map((b) => (
                <tr key={b.id}>
                  <td><strong>#{b.id}</strong></td>
                  <td>{b.stayName}</td>
                  <td>{b.customerName}</td>
                  <td>{b.customerPhone}</td>
                  <td>{b.customerEmail}</td>
                  <td>{b.ownerEmail || '—'}</td>
                  <td>{b.checkInDate}</td>
                  <td>{b.duration}</td>
                  <td>{b.specialRequests || '—'}</td>
                  <td>
                    <span className={`badge-status-${b.status?.toLowerCase()}`}>{b.status}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-xs btn-outline text-danger"
                      onClick={() => requestDelete('booking', b.id, `Booking #${b.id}`)}
                    >
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {stayBookings.length === 0 && <p className="admin-empty-note">No bookings yet.</p>}
        </div>
      )}

      {/* ── Tab: Orders Oversight ── */}
      {activeTab === 'orders' && (
        <div className="dashboard-table-wrapper mt-3">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Customer Email</th>
                <th>Dishes</th>
                <th>Cook Email</th>
                <th>Order Details</th>
                <th>Total (₹)</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {foodOrders.map((o) => (
                <tr key={o.id}>
                  <td><strong>#{o.id}</strong></td>
                  <td>{o.customerName}<div className="text-muted small">📞 {o.contactNumber}</div></td>
                  <td>{o.customerEmail}</td>
                  <td>{o.items?.map((it) => `${it.quantity}× ${it.name}`).join(', ')}</td>
                  <td>{o.cookEmail || '—'}</td>
                  <td>
                    {o.deliveryType} · {o.timeSlot}
                    <div className="text-muted small">{o.address || 'No delivery address'}</div>
                    {o.notes && <div className="text-muted small">Note: {o.notes}</div>}
                  </td>
                  <td className="font-bold text-navy">₹{o.totalAmount}</td>
                  <td>
                    <span className={`badge-status-${o.status?.toLowerCase()}`}>{o.status}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-xs btn-outline text-danger"
                      onClick={() => requestDelete('order', o.id, `Order #${o.id}`)}
                    >
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {foodOrders.length === 0 && <p className="admin-empty-note">No food orders yet.</p>}
        </div>
      )}

      {/* ── Tab: Complaints & Feedback ── */}
      {activeTab === 'feedback' && (
        <div className="dashboard-table-wrapper mt-3">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Submitted By</th>
                <th>Subject</th>
                <th>Message</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {feedbackItems?.map((item) => (
                <tr key={item.id}>
                  <td>{item.category}</td>
                  <td>
                    <strong>{item.name}</strong>
                    <div className="text-muted small">{item.email}</div>
                    {item.phone && <div className="text-muted small">{item.phone}</div>}
                  </td>
                  <td>{item.subject}</td>
                  <td className="admin-feedback-message">{item.message}</td>
                  <td className="text-muted small">{item.createdAt}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-xs btn-outline text-danger"
                      onClick={() => requestDelete('feedback', item.id, item.subject)}
                    >
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {feedbackItems === null && !feedbackError && (
            <p className="admin-empty-note">Loading complaints and feedback…</p>
          )}
          {feedbackError && <p className="admin-empty-note">{feedbackError}</p>}
          {feedbackItems && feedbackItems.length === 0 && !feedbackError && (
            <p className="admin-empty-note">No complaints or feedback have been submitted.</p>
          )}
        </div>
      )}
    </div>
  )
}
