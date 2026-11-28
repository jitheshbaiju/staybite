import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'

const DEFAULT_STAY_IMG = 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80'

export default function OwnerDashboard() {
  const { currentUser } = useAuth()
  const { stays, stayBookings, addStay, updateStay, deleteStay, updateStayBookingStatus, showToast } = useApp()

  const [showAddModal, setShowAddModal] = useState(false)
  const [editingStay, setEditingStay] = useState(null)

  // Property Form State
  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [city, setCity] = useState('Bangalore')
  const [rent, setRent] = useState('')
  const [deposit, setDeposit] = useState('')
  const [type, setType] = useState('PG')
  const [gender, setGender] = useState('Boys')
  const [imgUrl, setImgUrl] = useState(DEFAULT_STAY_IMG)
  const [description, setDescription] = useState('')
  const [roomDetails, setRoomDetails] = useState('')
  const [facilitiesStr, setFacilitiesStr] = useState('High-Speed Wi-Fi, Attached Washroom, 3 Times Homestyle Food, Daily Housekeeping')
  const [houseRulesStr, setHouseRulesStr] = useState('Gate closes at 10:30 PM, No smoking, Quiet hours after 10 PM')
  const [availability, setAvailability] = useState('Available Now')

  // Filter properties and bookings for this owner (or show all in demo mode)
  const ownerEmail = currentUser?.email || 'owner@staybite.demo'
  const myStays = stays.filter(
    (s) => !s.owner?.email || s.owner.email === ownerEmail || currentUser?.role === 'Admin'
  )
  const incomingBookings = stayBookings.filter(
    (b) => !b.ownerEmail || b.ownerEmail === ownerEmail || currentUser?.role === 'Admin'
  )

  const resetForm = () => {
    setName('')
    setLocation('')
    setCity('Bangalore')
    setRent('')
    setDeposit('')
    setType('PG')
    setGender('Boys')
    setImgUrl(DEFAULT_STAY_IMG)
    setDescription('')
    setRoomDetails('')
    setFacilitiesStr('High-Speed Wi-Fi, Attached Washroom, 3 Times Homestyle Food, Daily Housekeeping')
    setHouseRulesStr('Gate closes at 10:30 PM, No smoking, Quiet hours after 10 PM')
    setAvailability('Available Now')
    setEditingStay(null)
  }

  const handleOpenEdit = (stay) => {
    setEditingStay(stay)
    setName(stay.name)
    setLocation(stay.location)
    setCity(stay.city || 'Bangalore')
    setRent(stay.rent)
    setDeposit(stay.deposit || stay.rent * 2)
    setType(stay.type)
    setGender(stay.gender || 'Any')
    setImgUrl(stay.image || DEFAULT_STAY_IMG)
    setDescription(stay.description || '')
    setRoomDetails(stay.roomDetails || '')
    setFacilitiesStr(stay.facilities ? stay.facilities.join(', ') : '')
    setHouseRulesStr(stay.houseRules ? stay.houseRules.join(', ') : '')
    setAvailability(stay.availability || 'Available Now')
    setShowAddModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const facilities = facilitiesStr
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean)

    const houseRules = houseRulesStr
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean)

    const payload = {
      name,
      location,
      city,
      rent: Number(rent),
      deposit: Number(deposit) || Number(rent) * 2,
      type,
      gender,
      image: imgUrl || DEFAULT_STAY_IMG,
      images: [imgUrl || DEFAULT_STAY_IMG],
      description,
      roomDetails,
      facilities,
      houseRules,
      availability,
      owner: {
        name: currentUser?.name || 'Property Owner',
        phone: currentUser?.phone || '',
        email: currentUser?.email || '',
        rating: 4.9,
        propertiesCount: myStays.length + 1
      }
    }

    try {
      if (editingStay) {
        await updateStay(editingStay.id, payload)
      } else {
        await addStay(payload)
      }

      setShowAddModal(false)
      resetForm()
    } catch (err) {
      showToast(err.message || 'Failed to save property.', 'error')
    }
  }

  return (
    <div className="page-container owner-dashboard-page">
      {/* Banner */}
      <div className="dashboard-welcome-banner bg-teal-banner">
        <div>
          <span className="role-tag-pill">Property Owner Hub</span>
          <h1 className="welcome-name">{currentUser?.name || 'Rajesh Sharma'}</h1>
          <p className="welcome-sub">
            Manage your accommodation listings with zero brokerage. Review incoming tenant reservation requests.
          </p>
        </div>
        <div>
          <button
            type="button"
            className="btn btn-teal btn-lg"
            onClick={() => {
              resetForm()
              setShowAddModal(true)
            }}
          >
            + Add New Property Listing
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="dashboard-stats-grid">
        <div className="dash-stat-card">
          <div className="dash-stat-icon bg-teal-light">🏠</div>
          <div>
            <span className="dash-stat-number">{myStays.length}</span>
            <span className="dash-stat-label">Listed Properties</span>
          </div>
        </div>

        <div className="dash-stat-card">
          <div className="dash-stat-icon bg-navy-light">📋</div>
          <div>
            <span className="dash-stat-number">
              {incomingBookings.filter((b) => b.status === 'Pending').length}
            </span>
            <span className="dash-stat-label">Pending Tenant Requests</span>
          </div>
        </div>

        <div className="dash-stat-card">
          <div className="dash-stat-icon bg-orange-light">🤝</div>
          <div>
            <span className="dash-stat-number">
              {incomingBookings.filter((b) => b.status === 'Accepted').length}
            </span>
            <span className="dash-stat-label">Confirmed Bookings</span>
          </div>
        </div>
      </div>

      {/* Section 1: Tenant Booking Requests */}
      <section className="dashboard-section mt-4">
        <div className="section-header">
          <div>
            <h2 className="section-title">Tenant Booking Requests</h2>
            <p className="section-subtitle">Accept or reject direct tenant accommodation inquiries</p>
          </div>
        </div>

        {incomingBookings.length > 0 ? (
          <div className="dashboard-table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Tenant Details</th>
                  <th>Property</th>
                  <th>Check-in & Duration</th>
                  <th>Occupants</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {incomingBookings.map((bk) => (
                  <tr key={bk.id}>
                    <td>
                      <strong>#{bk.id}</strong>
                      <div className="text-muted small">{bk.createdAt}</div>
                    </td>
                    <td>
                      <div className="font-semibold">{bk.customerName}</div>
                      <div className="text-muted small">📞 {bk.customerPhone}</div>
                      <div className="text-muted small">{bk.customerEmail}</div>
                    </td>
                    <td>
                      <div className="font-medium">{bk.stayName}</div>
                      <div className="text-muted small">Rent: ₹{bk.rent}/mo</div>
                    </td>
                    <td>
                      <div>{bk.checkInDate}</div>
                      <div className="text-muted small">Duration: {bk.duration}</div>
                    </td>
                    <td>
                      <div>{bk.occupants} Person(s)</div>
                      {bk.specialRequests && bk.specialRequests !== 'None' && (
                        <div className="text-teal small">Req: {bk.specialRequests}</div>
                      )}
                    </td>
                    <td>
                      <span className={`badge-status-${bk.status.toLowerCase()}`}>
                        {bk.status}
                      </span>
                    </td>
                    <td>
                      <div className="status-action-btns">
                        {bk.status === 'Pending' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-xs btn-teal"
                              onClick={() => updateStayBookingStatus(bk.id, 'Accepted')}
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              className="btn btn-xs btn-outline text-danger"
                              onClick={() => updateStayBookingStatus(bk.id, 'Rejected')}
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {bk.status === 'Accepted' && (
                          <span className="text-success small">Accepted ✓</span>
                        )}
                        {bk.status === 'Rejected' && (
                          <span className="text-danger small">Rejected ✗</span>
                        )}
                        {bk.status === 'Cancelled' && (
                          <span className="text-muted small">Cancelled</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-subtext py-4 text-center">No booking requests received yet.</div>
        )}
      </section>

      {/* Section 2: Manage My Properties */}
      <section className="dashboard-section mt-5">
        <div className="section-header">
          <div>
            <h2 className="section-title">My Listed Accommodations</h2>
            <p className="section-subtitle">Update rents, amenities, availability, or add images</p>
          </div>
        </div>

        <div className="owner-stays-grid">
          {myStays.map((stay) => (
            <div key={stay.id} className="stay-manage-card">
              <img src={stay.image} alt={stay.name} className="stay-manage-img" />
              <div className="stay-manage-body">
                <div className="flex-between">
                  <span className="badge-type">{stay.type}</span>
                  <span className="badge-gender">{stay.gender}</span>
                </div>
                <h4 className="stay-manage-title mt-2">{stay.name}</h4>
                <p className="stay-manage-location">📍 {stay.location}</p>
                <div className="stay-manage-meta">
                  <span className="price-bold">₹{stay.rent.toLocaleString()}/mo</span>
                  <span className="text-success small">{stay.availability || 'Available'}</span>
                </div>
                <div className="stay-manage-actions">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={() => handleOpenEdit(stay)}
                  >
                    Edit Details
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline text-danger"
                    onClick={() => deleteStay(stay.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Add / Edit Accommodation Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-dialog modal-dialog-lg">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingStay ? 'Edit Property Details' : 'List New Accommodation'}
              </h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowAddModal(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-grid-2col">
                <div className="form-group">
                  <label className="form-label">Property Name / Title</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Sunrise Luxury PG for Women"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Location / Area</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Sector 2, HSR Layout, Bangalore"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-grid-3col">
                <div className="form-group">
                  <label className="form-label">Monthly Rent (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 7500"
                    value={rent}
                    onChange={(e) => setRent(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Deposit (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 15000"
                    value={deposit}
                    onChange={(e) => setDeposit(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    className="form-control"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-grid-3col">
                <div className="form-group">
                  <label className="form-label">Property Type</label>
                  <select
                    className="form-control"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    <option value="PG">PG</option>
                    <option value="Hostel">Hostel</option>
                    <option value="Shared Room">Shared Room</option>
                    <option value="Single Room">Single Room</option>
                    <option value="Apartment">Apartment</option>
                    <option value="House">House</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Gender Preference</label>
                  <select
                    className="form-control"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="Boys">Boys</option>
                    <option value="Girls">Girls</option>
                    <option value="Unisex">Unisex</option>
                    <option value="Any">Any</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Availability Status</label>
                  <input
                    type="text"
                    className="form-control"
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Property Image URL</label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://images.unsplash.com/..."
                  value={imgUrl}
                  onChange={(e) => setImgUrl(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">About the Property (Description)</label>
                <textarea
                  className="form-control"
                  rows="2"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                ></textarea>
              </div>

              <div className="form-group">
                <label className="form-label">Room Details</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Twin sharing with study desks, private wardrobes and balcony"
                  value={roomDetails}
                  onChange={(e) => setRoomDetails(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Facilities & Amenities (Comma separated)</label>
                <input
                  type="text"
                  className="form-control"
                  value={facilitiesStr}
                  onChange={(e) => setFacilitiesStr(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">House Rules (Comma separated)</label>
                <input
                  type="text"
                  className="form-control"
                  value={houseRulesStr}
                  onChange={(e) => setHouseRulesStr(e.target.value)}
                />
              </div>

              <div className="modal-actions mt-3">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingStay ? 'Save Updates' : 'Publish Property'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
