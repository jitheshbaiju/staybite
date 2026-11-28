import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import { useChat } from '../context/ChatContext'
import HostChatDashboard from '../components/HostChatDashboard'

const DEFAULT_FOOD_IMG = 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80'

export default function CookDashboard() {
  const { currentUser } = useAuth()
  const { foods, foodOrders, addFood, updateFood, deleteFood, updateFoodOrderStatus, showToast } = useApp()
  const { conversations } = useChat()

  const [dashboardTab, setDashboardTab] = useState('orders') // 'orders', 'chat', 'menu'
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingFood, setEditingFood] = useState(null)

  // Form State
  const [foodName, setFoodName] = useState('')
  const [foodDesc, setFoodDesc] = useState('')
  const [foodPrice, setFoodPrice] = useState('')
  const [foodCategory, setFoodCategory] = useState('Lunch')
  const [foodType, setFoodType] = useState('Vegetarian')
  const [foodImg, setFoodImg] = useState(DEFAULT_FOOD_IMG)
  const [availableQty, setAvailableQty] = useState(15)
  const [ingredientsText, setIngredientsText] = useState('')

  // Filter foods and orders for this cook (or show all in demo mode)
  const cookEmail = currentUser?.email || 'cook@staybite.demo'
  const myFoods = foods.filter(
    (f) => !f.cook?.email || f.cook.email === cookEmail || currentUser?.role === 'Admin'
  )
  const incomingOrders = foodOrders.filter(
    (o) => !o.cookEmail || o.cookEmail === cookEmail || currentUser?.role === 'Admin'
  )

  const unreadInquiries = conversations
    .filter((c) => c.type === 'host' && (!c.hostEmail || c.hostEmail === cookEmail))
    .reduce((sum, c) => sum + (c.unreadByHost || 0), 0)

  const resetForm = () => {
    setFoodName('')
    setFoodDesc('')
    setFoodPrice('')
    setFoodCategory('Lunch')
    setFoodType('Vegetarian')
    setFoodImg(DEFAULT_FOOD_IMG)
    setAvailableQty(15)
    setIngredientsText('')
    setEditingFood(null)
  }

  const handleOpenEdit = (food) => {
    setEditingFood(food)
    setFoodName(food.name)
    setFoodDesc(food.description || '')
    setFoodPrice(food.price)
    setFoodCategory(food.category)
    setFoodType(food.foodType)
    setFoodImg(food.image || DEFAULT_FOOD_IMG)
    setAvailableQty(food.availableQuantity || 10)
    setIngredientsText(food.ingredients ? food.ingredients.join(', ') : '')
    setShowAddModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const ingredients = ingredientsText
      ? ingredientsText.split(',').map((s) => s.trim()).filter(Boolean)
      : ['Fresh Farm Ingredients', 'Pure Spices', 'Homemade Desi Ghee']

    try {
      if (editingFood) {
        await updateFood(editingFood.id, {
          name: foodName,
          description: foodDesc,
          price: Number(foodPrice),
          category: foodCategory,
          foodType,
          image: foodImg || DEFAULT_FOOD_IMG,
          availableQuantity: Number(availableQty),
          ingredients
        })
      } else {
        await addFood({
          name: foodName,
          description: foodDesc,
          price: Number(foodPrice),
          category: foodCategory,
          foodType,
          image: foodImg || DEFAULT_FOOD_IMG,
          availableQuantity: Number(availableQty),
          ingredients,
          cook: {
            name: currentUser?.name || 'Home Cook',
            role: 'Home Cook',
            email: currentUser?.email || '',
            location: currentUser?.location || 'Bangalore',
            rating: 4.9,
            ordersFulfilled: 0
          }
        })
      }

      setShowAddModal(false)
      resetForm()
    } catch (err) {
      showToast(err.message || 'Failed to save dish.', 'error')
    }
  }

  return (
    <div className="page-container cook-dashboard-page">
      {/* Banner */}
      <div className="dashboard-welcome-banner bg-orange-banner">
        <div>
          <span className="role-tag-pill">Home Cook Kitchen</span>
          <h1 className="welcome-name">Chef {currentUser?.name || 'Sunita Devi'}</h1>
          <p className="welcome-sub">
            Manage your daily home-cooked menu dishes, review incoming diner orders, and update preparation progress.
          </p>
        </div>
        <div>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => {
              resetForm()
              setShowAddModal(true)
            }}
          >
            + Add New Dish to Menu
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="dashboard-stats-grid">
        <div className="dash-stat-card" onClick={() => setDashboardTab('menu')} style={{ cursor: 'pointer' }}>
          <div className="dash-stat-icon bg-orange-light">🍲</div>
          <div>
            <span className="dash-stat-number">{myFoods.length}</span>
            <span className="dash-stat-label">Active Menu Items</span>
          </div>
        </div>

        <div className="dash-stat-card" onClick={() => setDashboardTab('orders')} style={{ cursor: 'pointer' }}>
          <div className="dash-stat-icon bg-teal-light">📥</div>
          <div>
            <span className="dash-stat-number">
              {incomingOrders.filter((o) => o.status === 'Pending' || o.status === 'Preparing').length}
            </span>
            <span className="dash-stat-label">Active Orders in Kitchen</span>
          </div>
        </div>

        <div className="dash-stat-card" onClick={() => setDashboardTab('chat')} style={{ cursor: 'pointer' }}>
          <div className="dash-stat-icon bg-navy-light">💬</div>
          <div>
            <span className="dash-stat-number">{unreadInquiries}</span>
            <span className="dash-stat-label">Customer Chat Inquiries</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="tabs-toggle-container mt-4 mb-4">
        <button
          type="button"
          className={`tab-toggle-btn ${dashboardTab === 'orders' ? 'active' : ''}`}
          onClick={() => setDashboardTab('orders')}
        >
          📥 Incoming Orders ({incomingOrders.length})
        </button>
        <button
          type="button"
          className={`tab-toggle-btn ${dashboardTab === 'chat' ? 'active' : ''}`}
          onClick={() => setDashboardTab('chat')}
        >
          💬 Customer Chat & Inquiries {unreadInquiries > 0 && `(${unreadInquiries} New)`}
        </button>
        <button
          type="button"
          className={`tab-toggle-btn ${dashboardTab === 'menu' ? 'active' : ''}`}
          onClick={() => setDashboardTab('menu')}
        >
          🍲 Menu Management ({myFoods.length})
        </button>
      </div>

      {/* Tab 1: Incoming Orders Management */}
      {dashboardTab === 'orders' && (
        <section className="dashboard-section mt-2">
          <div className="section-header">
            <div>
              <h2 className="section-title">Incoming Customer Food Orders</h2>
              <p className="section-subtitle">Accept, reject, and update cooking status</p>
            </div>
          </div>

          {incomingOrders.length > 0 ? (
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer Details</th>
                    <th>Ordered Dishes</th>
                    <th>Delivery Method</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {incomingOrders.map((ord) => (
                    <tr key={ord.id}>
                      <td>
                        <strong>#{ord.id}</strong>
                        <div className="text-muted small">{new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      </td>
                      <td>
                        <div className="font-semibold">{ord.customerName}</div>
                        <div className="text-muted small">📞 {ord.contactNumber}</div>
                      </td>
                      <td>
                        <div className="ord-items-cell">
                          {ord.items?.map((it, i) => (
                            <div key={i}>{it.quantity}x {it.name}</div>
                          ))}
                        </div>
                        {ord.notes && <div className="text-orange small">Note: "{ord.notes}"</div>}
                      </td>
                      <td>
                        <div>{ord.deliveryType}</div>
                        <div className="text-muted small">{ord.timeSlot}</div>
                      </td>
                      <td className="font-bold text-navy">
                        ₹{ord.totalAmount}
                      </td>
                      <td>
                        <span className={`badge-status-${ord.status.toLowerCase()}`}>
                          {ord.status}
                        </span>
                      </td>
                      <td>
                        <div className="status-action-btns">
                          {ord.status === 'Pending' && (
                            <>
                              <button
                                type="button"
                                className="btn btn-xs btn-primary"
                                onClick={() => updateFoodOrderStatus(ord.id, 'Accepted')}
                              >
                                Accept
                              </button>
                              <button
                                type="button"
                                className="btn btn-xs btn-outline text-danger"
                                onClick={() => updateFoodOrderStatus(ord.id, 'Rejected')}
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {ord.status === 'Accepted' && (
                            <button
                              type="button"
                              className="btn btn-xs btn-primary"
                              onClick={() => updateFoodOrderStatus(ord.id, 'Preparing')}
                            >
                              Start Cooking
                            </button>
                          )}
                          {ord.status === 'Preparing' && (
                            <button
                              type="button"
                              className="btn btn-xs btn-teal"
                              onClick={() => updateFoodOrderStatus(ord.id, 'Ready')}
                            >
                              Mark as Ready
                            </button>
                          )}
                          {ord.status === 'Ready' && (
                            <button
                              type="button"
                              className="btn btn-xs btn-primary"
                              onClick={() => updateFoodOrderStatus(ord.id, 'Delivered')}
                            >
                              Mark Delivered
                            </button>
                          )}
                          {ord.status === 'Delivered' && (
                            <span className="text-success small">Completed ✓</span>
                          )}
                          {ord.status === 'Rejected' && (
                            <span className="text-danger small">Declined ✗</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-subtext py-4 text-center">No orders received yet.</div>
          )}
        </section>
      )}

      {/* Tab 2: Food Host Chat & Direct Messaging */}
      {dashboardTab === 'chat' && (
        <section className="dashboard-section mt-2">
          <div className="section-header">
            <div>
              <h2 className="section-title">Customer Messaging & Inquiries</h2>
              <p className="section-subtitle">
                Reply to customer questions regarding spice levels, availability, and delivery updates
              </p>
            </div>
          </div>
          <HostChatDashboard />
        </section>
      )}

      {/* Tab 3: Manage Food Listings */}
      {dashboardTab === 'menu' && (
        <section className="dashboard-section mt-2">
          <div className="section-header">
            <div>
              <h2 className="section-title">My Kitchen Menu Dishes</h2>
              <p className="section-subtitle">Add, update prices, or remove items</p>
            </div>
          </div>

          <div className="cook-menu-grid">
            {myFoods.map((item) => (
              <div key={item.id} className="menu-manage-card">
                <img src={item.image} alt={item.name} className="menu-manage-img" />
                <div className="menu-manage-body">
                  <div className="flex-between">
                    <span className={`badge-diet ${item.foodType === 'Vegetarian' ? 'badge-veg' : 'badge-nonveg'}`}>
                      {item.foodType}
                    </span>
                    <span className="badge-category">{item.category}</span>
                  </div>
                  <h4 className="menu-manage-title mt-2">{item.name}</h4>
                  <p className="menu-manage-desc">{item.description}</p>
                  <div className="menu-manage-meta">
                    <span className="price-bold">₹{item.price}</span>
                    <span className="text-muted small">Qty: {item.availableQuantity}</span>
                  </div>
                  <div className="menu-manage-actions">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => handleOpenEdit(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline text-danger"
                      onClick={() => deleteFood(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Add / Edit Food Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-dialog modal-dialog-lg">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingFood ? 'Edit Menu Dish' : 'Add New Homemade Dish'}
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
                  <label className="form-label">Dish Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Kashmiri Dum Aloo with Roti"
                    value={foodName}
                    onChange={(e) => setFoodName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Price (₹ per plate)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 110"
                    value={foodPrice}
                    onChange={(e) => setFoodPrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-grid-2col">
                <div className="form-group">
                  <label className="form-label">Meal Category</label>
                  <select
                    className="form-control"
                    value={foodCategory}
                    onChange={(e) => setFoodCategory(e.target.value)}
                  >
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Dinner">Dinner</option>
                    <option value="Snacks">Snacks</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Diet Type</label>
                  <select
                    className="form-control"
                    value={foodType}
                    onChange={(e) => setFoodType(e.target.value)}
                  >
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Non-Vegetarian">Non-Vegetarian</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Dish Description</label>
                <textarea
                  className="form-control"
                  rows="2"
                  placeholder="Describe your authentic taste, recipe style..."
                  value={foodDesc}
                  onChange={(e) => setFoodDesc(e.target.value)}
                  required
                ></textarea>
              </div>

              <div className="form-grid-2col">
                <div className="form-group">
                  <label className="form-label">Image URL</label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://images.unsplash.com/..."
                    value={foodImg}
                    onChange={(e) => setFoodImg(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Available Daily Portions</label>
                  <input
                    type="number"
                    className="form-control"
                    value={availableQty}
                    onChange={(e) => setAvailableQty(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Key Ingredients (Comma separated)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Basmati Rice, Fresh Paneer, Kasuri Methi, Desi Ghee"
                  value={ingredientsText}
                  onChange={(e) => setIngredientsText(e.target.value)}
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
                  {editingFood ? 'Save Updates' : 'Add to Menu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
