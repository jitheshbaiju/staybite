import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'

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

function EditUserModal({ user, onSave, onClose }) {
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone || '', role: user.role })
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))
  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal-card admin-modal-wide" onClick={(e) => e.stopPropagation()}>
        <h3 className="admin-modal-title">✏️ Edit User</h3>
        <div className="admin-edit-form">
          <label>Full Name</label>
          <input className="form-input" value={form.name} onChange={(e) => set('name', e.target.value)} />
          <label>Email</label>
          <input className="form-input" value={form.email} onChange={(e) => set('email', e.target.value)} />
          <label>Phone</label>
          <input className="form-input" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          <label>Role</label>
          <select className="form-select" value={form.role} onChange={(e) => set('role', e.target.value)}>
            <option>Customer</option>
            <option>Home Cook</option>
            <option>Property Owner</option>
            <option>Admin</option>
          </select>
        </div>
        <div className="admin-modal-actions">
          <button type="button" className="btn btn-sm btn-outline" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => onSave(form)}>Save Changes</button>
        </div>
      </div>
    </div>
  )
}

function EditStayModal({ stay, onSave, onClose }) {
  const [form, setForm] = useState({ name: stay.name, location: stay.location, type: stay.type, rent: stay.rent, gender: stay.gender || 'Any' })
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))
  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal-card admin-modal-wide" onClick={(e) => e.stopPropagation()}>
        <h3 className="admin-modal-title">✏️ Edit Stay Property</h3>
        <div className="admin-edit-form">
          <label>Property Name</label>
          <input className="form-input" value={form.name} onChange={(e) => set('name', e.target.value)} />
          <label>Location</label>
          <input className="form-input" value={form.location} onChange={(e) => set('location', e.target.value)} />
          <label>Type</label>
          <select className="form-select" value={form.type} onChange={(e) => set('type', e.target.value)}>
            <option>PG</option><option>Hostel</option><option>Shared Room</option>
            <option>Single Room</option><option>House</option><option>Apartment</option>
          </select>
          <label>Monthly Rent (₹)</label>
          <input className="form-input" type="number" value={form.rent} onChange={(e) => set('rent', Number(e.target.value))} />
          <label>Gender Preference</label>
          <select className="form-select" value={form.gender} onChange={(e) => set('gender', e.target.value)}>
            <option>Any</option><option>Male</option><option>Female</option>
          </select>
        </div>
        <div className="admin-modal-actions">
          <button type="button" className="btn btn-sm btn-outline" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => onSave(form)}>Save Changes</button>
        </div>
      </div>
    </div>
  )
}

function EditFoodModal({ food, onSave, onClose }) {
  const [form, setForm] = useState({ name: food.name, category: food.category, foodType: food.foodType, price: food.price, availableQuantity: food.availableQuantity || 10 })
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))
  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal-card admin-modal-wide" onClick={(e) => e.stopPropagation()}>
        <h3 className="admin-modal-title">✏️ Edit Food Dish</h3>
        <div className="admin-edit-form">
          <label>Dish Name</label>
          <input className="form-input" value={form.name} onChange={(e) => set('name', e.target.value)} />
          <label>Category</label>
          <select className="form-select" value={form.category} onChange={(e) => set('category', e.target.value)}>
            <option>Breakfast</option><option>Lunch</option><option>Dinner</option>
            <option>Snacks</option><option>Beverages</option>
          </select>
          <label>Food Type</label>
          <select className="form-select" value={form.foodType} onChange={(e) => set('foodType', e.target.value)}>
            <option>Vegetarian</option><option>Non-Vegetarian</option>
          </select>
          <label>Price (₹)</label>
          <input className="form-input" type="number" value={form.price} onChange={(e) => set('price', Number(e.target.value))} />
          <label>Available Quantity</label>
          <input className="form-input" type="number" value={form.availableQuantity} onChange={(e) => set('availableQuantity', Number(e.target.value))} />
        </div>
        <div className="admin-modal-actions">
          <button type="button" className="btn btn-sm btn-outline" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => onSave(form)}>Save Changes</button>
        </div>
      </div>
    </div>
  )
}

/* ── Main Admin Dashboard ────────────────────────────────────────── */
export default function AdminDashboard() {
  const { users, adminUpdateUser, adminDeleteUser, refreshUsers } = useAuth()
  const { stays, foods, stayBookings, foodOrders, deleteStay, updateStay, deleteFood, updateFood, refreshData, showToast } = useApp()

  const [activeTab, setActiveTab] = useState('overview')

  // Modal state
  const [confirmDelete, setConfirmDelete] = useState(null) // { type, id, label }
  const [editUser, setEditUser] = useState(null)
  const [editStay, setEditStay] = useState(null)
  const [editFood, setEditFood] = useState(null)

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

  /* ── Delete handlers ── */
  const requestDelete = (type, id, label) => setConfirmDelete({ type, id, label })

  const executeDelete = async () => {
    if (!confirmDelete) return
    const { type, id, label } = confirmDelete
    try {
      if (type === 'user') await adminDeleteUser(id)
      if (type === 'stay') await deleteStay(id)
      if (type === 'food') await deleteFood(id)
      showToast(`"${label}" has been removed.`, 'success')
    } catch (err) {
      showToast(err.message || `Failed to delete "${label}".`, 'error')
    } finally {
      setConfirmDelete(null)
    }
  }

  /* ── Save handlers ── */
  const saveUser = async (form) => {
    try {
      await adminUpdateUser(editUser.id, form)
      showToast(`User "${form.name}" updated successfully.`, 'success')
      setEditUser(null)
    } catch (err) {
      showToast(err.message || 'Failed to update user.', 'error')
    }
  }

  const saveStay = async (form) => {
    try {
      await updateStay(editStay.id, form)
      showToast(`Property "${form.name}" updated successfully.`, 'success')
      setEditStay(null)
    } catch (err) {
      showToast(err.message || 'Failed to update property.', 'error')
    }
  }

  const saveFood = async (form) => {
    try {
      await updateFood(editFood.id, form)
      showToast(`Dish "${form.name}" updated successfully.`, 'success')
      setEditFood(null)
    } catch (err) {
      showToast(err.message || 'Failed to update dish.', 'error')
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
      {editUser && <EditUserModal user={editUser} onSave={saveUser} onClose={() => setEditUser(null)} />}
      {editStay && <EditStayModal stay={editStay} onSave={saveStay} onClose={() => setEditStay(null)} />}
      {editFood && <EditFoodModal food={editFood} onSave={saveFood} onClose={() => setEditFood(null)} />}

      {/* Banner */}
      <div className="dashboard-welcome-banner bg-navy-banner">
        <div>
          <span className="role-tag-pill">Super Admin Portal</span>
          <h1 className="welcome-name text-white">StayBite System Administration</h1>
          <p className="welcome-sub text-light">
            Manage registered users, home cooks, property owners, stay listings, and food menu dishes.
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
        ].map(({ id, icon, label }) => (
          <button
            key={id}
            type="button"
            className={`tab-toggle-btn ${activeTab === id ? 'active' : ''}`}
            onClick={() => setActiveTab(id)}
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
              <li>✓ Admin can Edit &amp; Remove all Users, Properties, and Food Dishes</li>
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
                    <td className="text-muted small">{u.createdAt || '—'}</td>
                    <td>
                      <div className="admin-action-btns">
                        <button
                          type="button"
                          className="btn btn-xs btn-outline"
                          onClick={() => setEditUser(u)}
                          title="Edit user details"
                        >
                          ✏️ Edit
                        </button>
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
                  <td>{s.owner?.name}<div className="text-muted small">{s.owner?.phone}</div></td>
                  <td>
                    <div className="admin-action-btns">
                      <button
                        type="button"
                        className="btn btn-xs btn-outline"
                        onClick={() => setEditStay(s)}
                      >
                        ✏️ Edit
                      </button>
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
                  <td>{f.cook?.name}<div className="text-muted small">{f.cook?.location}</div></td>
                  <td>
                    <div className="admin-action-btns">
                      <button
                        type="button"
                        className="btn btn-xs btn-outline"
                        onClick={() => setEditFood(f)}
                      >
                        ✏️ Edit
                      </button>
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
                <th>Check-in</th>
                <th>Duration</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stayBookings.map((b) => (
                <tr key={b.id}>
                  <td><strong>#{b.id}</strong></td>
                  <td>{b.stayName}</td>
                  <td>{b.customerName}</td>
                  <td>{b.customerPhone}</td>
                  <td>{b.checkInDate}</td>
                  <td>{b.duration}</td>
                  <td>
                    <span className={`badge-status-${b.status?.toLowerCase()}`}>{b.status}</span>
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
                <th>Dishes</th>
                <th>Delivery</th>
                <th>Total (₹)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {foodOrders.map((o) => (
                <tr key={o.id}>
                  <td><strong>#{o.id}</strong></td>
                  <td>{o.customerName}<div className="text-muted small">📞 {o.contactNumber}</div></td>
                  <td>{o.items?.map((it) => `${it.quantity}× ${it.name}`).join(', ')}</td>
                  <td>{o.deliveryType}</td>
                  <td className="font-bold text-navy">₹{o.totalAmount}</td>
                  <td>
                    <span className={`badge-status-${o.status?.toLowerCase()}`}>{o.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {foodOrders.length === 0 && <p className="admin-empty-note">No food orders yet.</p>}
        </div>
      )}
    </div>
  )
}
