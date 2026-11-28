import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { apiRequest } from '../services/api'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const { currentUser, isAuthenticated } = useAuth()

  const [stays, setStays] = useState([])
  const [foods, setFoods] = useState([])
  const [stayBookings, setStayBookings] = useState([])
  const [foodOrders, setFoodOrders] = useState([])
  const [loadingCatalog, setLoadingCatalog] = useState(true)

  const [cart, setCart] = useState(() => {
    try {
      const stored = localStorage.getItem('staybite_cart')
      if (stored) return JSON.parse(stored)
    } catch {
      // fallback
    }
    return []
  })

  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => {
      setToast(null)
    }, 3500)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('staybite_cart', JSON.stringify(cart))
    } catch {
      // ignore
    }
  }, [cart])

  const loadCatalog = useCallback(async () => {
    try {
      const [staysData, foodsData] = await Promise.all([
        apiRequest('/stays/', { auth: false }),
        apiRequest('/foods/', { auth: false }),
      ])
      setStays(Array.isArray(staysData) ? staysData : [])
      setFoods(Array.isArray(foodsData) ? foodsData : [])
    } catch (err) {
      console.error('Failed to load catalog:', err)
    } finally {
      setLoadingCatalog(false)
    }
  }, [])

  const loadUserActivity = useCallback(async () => {
    if (!isAuthenticated || !currentUser) {
      setStayBookings([])
      setFoodOrders([])
      return
    }
    try {
      const [bookingsData, ordersData] = await Promise.all([
        apiRequest('/bookings/'),
        apiRequest('/orders/'),
      ])
      setStayBookings(Array.isArray(bookingsData) ? bookingsData : [])
      setFoodOrders(Array.isArray(ordersData) ? ordersData : [])
    } catch (err) {
      console.error('Failed to load user bookings/orders:', err)
    }
  }, [isAuthenticated, currentUser])

  useEffect(() => {
    let active = true
    Promise.all([
      apiRequest('/stays/', { auth: false }),
      apiRequest('/foods/', { auth: false }),
    ])
      .then(([staysData, foodsData]) => {
        if (!active) return
        setStays(Array.isArray(staysData) ? staysData : [])
        setFoods(Array.isArray(foodsData) ? foodsData : [])
      })
      .catch((err) => console.error('Failed to load catalog:', err))
      .finally(() => {
        if (active) setLoadingCatalog(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!isAuthenticated || !currentUser) return
    let active = true
    Promise.all([apiRequest('/bookings/'), apiRequest('/orders/')])
      .then(([bookingsData, ordersData]) => {
        if (!active) return
        setStayBookings(Array.isArray(bookingsData) ? bookingsData : [])
        setFoodOrders(Array.isArray(ordersData) ? ordersData : [])
      })
      .catch((err) => console.error('Failed to load user bookings/orders:', err))
    return () => {
      active = false
    }
  }, [isAuthenticated, currentUser])

  // --- Cart Functions ---
  const addToCart = (foodItem, quantity = 1) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.foodId === foodItem.id)
      if (existing) {
        showToast(`Increased quantity of "${foodItem.name}" in cart`)
        return prevCart.map((item) =>
          item.foodId === foodItem.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }
      showToast(`Added "${foodItem.name}" to cart!`)
      return [
        ...prevCart,
        {
          foodId: foodItem.id,
          name: foodItem.name,
          price: foodItem.price,
          image: foodItem.image,
          foodType: foodItem.foodType,
          cookName: foodItem.cook?.name || 'Home Cook',
          cookEmail: foodItem.cook?.email || '',
          quantity,
        },
      ]
    })
  }

  const removeFromCart = (foodId) => {
    setCart((prev) => prev.filter((item) => item.foodId !== foodId))
    showToast('Item removed from cart', 'info')
  }

  const updateCartQuantity = (foodId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.foodId === foodId) {
            const newQty = item.quantity + delta
            return newQty > 0 ? { ...item, quantity: newQty } : null
          }
          return item
        })
        .filter(Boolean)
    )
  }

  const clearCart = () => setCart([])

  // --- Order & Booking Functions ---
  const placeFoodOrder = async ({ customer, deliveryType, address, contactNumber, timeSlot, notes }) => {
    if (cart.length === 0) throw new Error('Your cart is empty.')

    const newOrder = await apiRequest('/orders/', {
      method: 'POST',
      body: {
        items: cart.map((c) => ({ foodId: c.foodId, quantity: c.quantity })),
        deliveryType,
        address,
        contactNumber,
        timeSlot,
        notes,
        customerName: customer?.name,
      },
    })

    setFoodOrders((prev) => [newOrder, ...prev])
    clearCart()
    showToast(`Order placed successfully! Order ID: ${newOrder.id}`)
    return newOrder
  }

  const cancelFoodOrder = async (orderId) => {
    try {
      const updated = await apiRequest(`/orders/${orderId}/status/`, {
        method: 'PATCH',
        body: { status: 'Cancelled' },
      })
      setFoodOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)))
      showToast(`Order #${orderId} was cancelled`, 'info')
    } catch (err) {
      showToast(err.message || 'Could not cancel order', 'error')
    }
  }

  const updateFoodOrderStatus = async (orderId, newStatus) => {
    try {
      const updated = await apiRequest(`/orders/${orderId}/status/`, {
        method: 'PATCH',
        body: { status: newStatus },
      })
      setFoodOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)))
      showToast(`Order #${orderId} status updated to "${newStatus}"`)
    } catch (err) {
      showToast(err.message || 'Failed to update order status', 'error')
    }
  }

  const createStayBooking = async ({ stay, checkInDate, duration, occupants, specialRequests, customer }) => {
    const newBooking = await apiRequest('/bookings/', {
      method: 'POST',
      body: {
        stayId: stay.id,
        checkInDate,
        duration,
        occupants,
        specialRequests: specialRequests || 'None',
        customerName: customer?.name,
        customerPhone: customer?.phone,
      },
    })

    setStayBookings((prev) => [newBooking, ...prev])
    showToast('Booking request submitted! Status: Pending review by owner.')
    return newBooking
  }

  const cancelStayBooking = async (bookingId) => {
    try {
      const updated = await apiRequest(`/bookings/${bookingId}/status/`, {
        method: 'PATCH',
        body: { status: 'Cancelled' },
      })
      setStayBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)))
      showToast(`Booking #${bookingId} has been cancelled`, 'info')
    } catch (err) {
      showToast(err.message || 'Could not cancel booking', 'error')
    }
  }

  const updateStayBookingStatus = async (bookingId, newStatus) => {
    try {
      const updated = await apiRequest(`/bookings/${bookingId}/status/`, {
        method: 'PATCH',
        body: { status: newStatus },
      })
      setStayBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)))
      showToast(`Booking #${bookingId} marked as ${newStatus}`)
    } catch (err) {
      showToast(err.message || 'Failed to update booking status', 'error')
    }
  }

  // --- Stays CRUD ---
  const addStay = async (stayData) => {
    const newStay = await apiRequest('/stays/', {
      method: 'POST',
      body: stayData,
    })
    setStays((prev) => [newStay, ...prev])
    showToast(`Accommodation "${newStay.name}" listed successfully!`)
    return newStay
  }

  const updateStay = async (id, updatedFields) => {
    const updated = await apiRequest(`/stays/${id}/`, {
      method: 'PATCH',
      body: updatedFields,
    })
    setStays((prev) => prev.map((s) => (s.id === id ? updated : s)))
    showToast('Property details updated successfully!')
    return updated
  }

  const deleteStay = async (id) => {
    await apiRequest(`/stays/${id}/`, { method: 'DELETE' })
    setStays((prev) => prev.filter((s) => s.id !== id))
    showToast('Property listing deleted', 'info')
  }

  // --- Foods CRUD ---
  const addFood = async (foodData) => {
    const newFood = await apiRequest('/foods/', {
      method: 'POST',
      body: foodData,
    })
    setFoods((prev) => [newFood, ...prev])
    showToast(`Dish "${newFood.name}" added to your home menu!`)
    return newFood
  }

  const updateFood = async (id, updatedFields) => {
    const updated = await apiRequest(`/foods/${id}/`, {
      method: 'PATCH',
      body: updatedFields,
    })
    setFoods((prev) => prev.map((f) => (f.id === id ? updated : f)))
    showToast('Menu item updated successfully!')
    return updated
  }

  const deleteFood = async (id) => {
    await apiRequest(`/foods/${id}/`, { method: 'DELETE' })
    setFoods((prev) => prev.filter((f) => f.id !== id))
    showToast('Menu item removed', 'info')
  }

  const refreshData = async () => {
    await Promise.all([loadCatalog(), loadUserActivity()])
    showToast('Data synced with server.', 'info')
  }

  const visibleBookings = isAuthenticated && currentUser ? stayBookings : []
  const visibleOrders = isAuthenticated && currentUser ? foodOrders : []

  return (
    <AppContext.Provider
      value={{
        stays,
        foods,
        cart,
        stayBookings: visibleBookings,
        foodOrders: visibleOrders,
        loadingCatalog,
        toast,
        showToast,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        placeFoodOrder,
        cancelFoodOrder,
        updateFoodOrderStatus,
        createStayBooking,
        cancelStayBooking,
        updateStayBookingStatus,
        addStay,
        updateStay,
        deleteStay,
        addFood,
        updateFood,
        deleteFood,
        refreshData,
        resetDemoData: refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}
