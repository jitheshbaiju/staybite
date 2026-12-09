import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import { useChat } from '../context/ChatContext'
import EmptyState from '../components/EmptyState'

export default function MyBookingsOrders() {
  const { currentUser } = useAuth()
  const { stayBookings, foodOrders, cancelStayBooking, cancelFoodOrder } = useApp()
  const { startChatWithHost } = useChat()

  const [activeTab, setActiveTab] = useState('stays') // 'stays' or 'food'

  const myBookings = stayBookings.filter(
    (b) => !currentUser || b.customerEmail === currentUser.email || b.customerName === currentUser.name
  )

  const myOrders = foodOrders.filter(
    (o) => !currentUser || o.customerEmail === currentUser.email || o.customerName === currentUser.name
  )

  return (
    <div className="page-container bookings-orders-page">
      <div className="page-header-banner mb-3">
        <div className="section-tag text-teal">YOUR HISTORY</div>
        <h1 className="page-title">My Bookings & Food Orders</h1>
        <p className="page-desc">
          Track the real-time status of your accommodation requests and homemade meal orders.
        </p>
      </div>

      {/* Tabs */}
      <div className="tabs-toggle-container">
        <button
          type="button"
          className={`tab-toggle-btn ${activeTab === 'stays' ? 'active' : ''}`}
          onClick={() => setActiveTab('stays')}
        >
          🏠 Stay Bookings ({myBookings.length})
        </button>
        <button
          type="button"
          className={`tab-toggle-btn ${activeTab === 'food' ? 'active' : ''}`}
          onClick={() => setActiveTab('food')}
        >
          🍲 Food Orders ({myOrders.length})
        </button>
      </div>

      {/* Stays Tab */}
      {activeTab === 'stays' && (
        <div className="tab-content-panel">
          {myBookings.length > 0 ? (
            <div className="history-cards-grid">
              {myBookings.map((bk) => (
                <div key={bk.id} className="history-card">
                  <div className="history-card-header">
                    <div>
                      <span className="history-ref-id">Booking #{bk.id}</span>
                      <h3 className="history-title">{bk.stayName}</h3>
                      <p className="history-sub-loc">📍 {bk.location}</p>
                    </div>
                    <span className={`badge-status-${bk.status.toLowerCase()}`}>
                      {bk.status}
                    </span>
                  </div>

                  <hr className="owner-divider" />

                  <div className="history-meta-grid">
                    <div>
                      <span className="meta-lbl">Check-in Date:</span>
                      <span className="meta-val">{bk.checkInDate}</span>
                    </div>
                    <div>
                      <span className="meta-lbl">Stay Duration:</span>
                      <span className="meta-val">{bk.duration}</span>
                    </div>
                    <div>
                      <span className="meta-lbl">Monthly Rent:</span>
                      <span className="meta-val font-semibold">₹{bk.rent.toLocaleString()} / mo</span>
                    </div>
                    <div>
                      <span className="meta-lbl">Occupants:</span>
                      <span className="meta-val">{bk.occupants} Person(s)</span>
                    </div>
                  </div>

                  {bk.specialRequests && bk.specialRequests !== 'None' && (
                    <div className="history-note-box">
                      <strong>Special Request:</strong> {bk.specialRequests}
                    </div>
                  )}

                  <div className="history-card-footer">
                    <span className="booked-date-hint">Requested on {bk.createdAt}</span>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() => startChatWithHost({ bookingId: bk.id })}
                        disabled={currentUser?.role !== 'Customer' || bk.status !== 'Accepted'}
                      >
                        {currentUser?.role === 'Customer' && bk.status === 'Accepted'
                          ? '💬 Chat with Owner'
                          : 'Customer chat after confirmation'}
                      </button>

                      {currentUser?.role === 'Customer' &&
                        ['Pending', 'Accepted'].includes(bk.status) && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline text-danger"
                          onClick={() => cancelStayBooking(bk.id)}
                        >
                          Cancel Request
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No Stay Bookings Found"
              description="You have not requested any room or PG bookings yet."
              actionText="Explore Accommodations"
              actionLink="/accommodation"
            />
          )}
        </div>
      )}

      {/* Food Tab */}
      {activeTab === 'food' && (
        <div className="tab-content-panel">
          {myOrders.length > 0 ? (
            <div className="history-cards-grid">
              {myOrders.map((ord) => (
                <div key={ord.id} className="history-card">
                  <div className="history-card-header">
                    <div>
                      <span className="history-ref-id">Order ID: {ord.id}</span>
                      <h3 className="history-title">
                        {ord.items?.map((i) => `${i.quantity}x ${i.name}`).join(', ') || 'Homemade Meals'}
                      </h3>
                      <p className="history-sub-loc">
                        {ord.deliveryType} • {ord.timeSlot}
                      </p>
                    </div>
                    <span className={`badge-status-${ord.status.toLowerCase()}`}>
                      {ord.status}
                    </span>
                  </div>

                  <hr className="owner-divider" />

                  <div className="order-items-breakdown">
                    {ord.items?.map((item, idx) => (
                      <div key={idx} className="order-subitem-row">
                        <span>{item.quantity} x {item.name} (By {item.cookName})</span>
                        <span>₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                    {ord.deliveryCharge > 0 && (
                      <div className="order-subitem-row text-muted">
                        <span>Delivery Fee</span>
                        <span>₹{ord.deliveryCharge}</span>
                      </div>
                    )}
                  </div>

                  <hr className="owner-divider" />

                  <div className="history-card-footer">
                    <div>
                      <span className="meta-lbl">Total Amount:</span>
                      <span className="font-bold text-navy text-lg"> ₹{ord.totalAmount}</span>
                      <span className="text-muted small ml-2">(Demo Pay on Delivery)</span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() => startChatWithHost({ orderId: ord.id })}
                        disabled={
                          currentUser?.role !== 'Customer' ||
                          !['Accepted', 'Preparing', 'Ready for Delivery', 'Delivered'].includes(
                            ord.status
                          )
                        }
                      >
                        {currentUser?.role === 'Customer' &&
                        ['Accepted', 'Preparing', 'Ready for Delivery', 'Delivered'].includes(
                          ord.status
                        )
                          ? '💬 Chat with Host'
                          : 'Customer chat after confirmation'}
                      </button>

                      {currentUser?.role === 'Customer' && ord.status === 'Pending' && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline text-danger"
                          onClick={() => cancelFoodOrder(ord.id)}
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No Food Orders Yet"
              description="You haven't ordered any delicious homemade food yet."
              actionText="Order Homemade Food"
              actionLink="/food"
            />
          )}
        </div>
      )}
    </div>
  )
}
