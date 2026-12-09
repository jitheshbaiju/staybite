import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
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
  const catalogRequestId = useRef(0)

  const [cartsByUser, setCartsByUser] = useState(() => {
    try {
      const stored = localStorage.getItem('staybite_carts_by_user')
      if (stored) return JSON.parse(stored)
    } catch {
      // fallback
    }
    return {}
  })

  const [stayCartsByUser, setStayCartsByUser] = useState(() => {
    try {
      const stored = localStorage.getItem('staybite_stay_carts_by_user')
      if (stored) return JSON.parse(stored)
    } catch {
      // fallback
    }
    return {}
  })

  const userCartKey =
    isAuthenticated && currentUser?.email ? currentUser.email.trim().toLowerCase() : null
  const cart = userCartKey ? cartsByUser[userCartKey] || [] : []
  const stayCart = userCartKey ? stayCartsByUser[userCartKey] || [] : []

  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => {
      setToast(null)
    }, 3500)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('staybite_carts_by_user', JSON.stringify(cartsByUser))
    } catch {
      // ignore
    }
  }, [cartsByUser])

  useEffect(() => {
    try {
      localStorage.setItem('staybite_stay_carts_by_user', JSON.stringify(stayCartsByUser))
    } catch {
      // ignore
    }
  }, [stayCartsByUser])

  const fetchCatalog = useCallback(
    () =>
      Promise.all([
        apiRequest('/stays/', { auth: isAuthenticated }),
        apiRequest('/foods/', { auth: isAuthenticated }),
      ]),
    [isAuthenticated]
  )

  const loadCatalog = useCallback(async () => {
    const requestId = ++catalogRequestId.current
    try {
      const [staysData, foodsData] = await fetchCatalog()
      if (requestId === catalogRequestId.current) {
        setStays(Array.isArray(staysData) ? staysData : [])
        setFoods(Array.isArray(foodsData) ? foodsData : [])
      }
    } catch (err) {
      if (requestId === catalogRequestId.current) {
        console.error('Failed to load catalog:', err)
      }
    } finally {
      if (requestId === catalogRequestId.current) {
        setLoadingCatalog(false)
      }
    }
  }, [fetchCatalog])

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
    const requestId = ++catalogRequestId.current
    fetchCatalog()
      .then(([staysData, foodsData]) => {
        if (!active || requestId !== catalogRequestId.current) return
        setStays(Array.isArray(staysData) ? staysData : [])
        setFoods(Array.isArray(foodsData) ? foodsData : [])
      })
      .catch((err) => {
        if (active && requestId === catalogRequestId.current) {
          console.error('Failed to load catalog:', err)
        }
      })
      .finally(() => {
        if (active && requestId === catalogRequestId.current) {
          setLoadingCatalog(false)
        }
      })
    return () => {
      active = false
      catalogRequestId.current += 1
    }
  }, [fetchCatalog])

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

  // --- Cart Functions (Login Required) ---
  const addToCart = (foodItem, quantity = 1) => {
    if (!userCartKey) {
      showToast('Please login first to add food to your cart.', 'error')
      return false
    }
    const qtyToAdd = Math.max(1, Number(quantity) || 1)
    const maxQty =
      Number(foodItem.availableQuantity) > 0 ? Number(foodItem.availableQuantity) : Infinity

    const currentUserCart = cartsByUser[userCartKey] || []
    const existing = currentUserCart.find((item) => item.foodId === foodItem.id)
    if (existing) {
      showToast(`"${foodItem.name}" is already in your cart`, 'info')
      return false
    }

    const clampedQty = Math.min(maxQty, qtyToAdd)
    setCartsByUser((prev) => ({
      ...prev,
      [userCartKey]: [
        ...(prev[userCartKey] || []),
        {
          foodId: foodItem.id,
          name: foodItem.name,
          price: foodItem.price,
          image: foodItem.image,
          foodType: foodItem.foodType,
          cookName: foodItem.cook?.name || 'Home Cook',
          cookEmail: foodItem.cook?.email || '',
          quantity: clampedQty,
        },
      ],
    }))
    showToast(`Added "${foodItem.name}" to cart!`)
    return true
  }

  const removeFromCart = (foodId) => {
    if (!userCartKey) return
    setCartsByUser((prev) => ({
      ...prev,
      [userCartKey]: (prev[userCartKey] || []).filter((item) => item.foodId !== foodId),
    }))
    showToast('Item removed from cart', 'info')
  }

  const updateCartQuantity = (foodId, delta) => {
    if (!userCartKey) return
    const liveFood = foods.find((f) => f.id === foodId)
    const maxQty =
      liveFood && Number(liveFood.availableQuantity) > 0
        ? Number(liveFood.availableQuantity)
        : Infinity

    setCartsByUser((prev) => ({
      ...prev,
      [userCartKey]: (prev[userCartKey] || [])
        .map((item) => {
          if (item.foodId === foodId) {
            const newQty = Math.min(maxQty, item.quantity + delta)
            return newQty > 0 ? { ...item, quantity: newQty } : null
          }
          return item
        })
        .filter(Boolean),
    }))
  }

  const clearCart = () => {
    if (!userCartKey) return
    setCartsByUser((prev) => ({
      ...prev,
      [userCartKey]: [],
    }))
  }

  const hasActiveStayBooking = (stayId) =>
    stayBookings.some(
      (booking) =>
        booking.stayId === stayId &&
        booking.customerEmail?.toLowerCase() === currentUser?.email?.toLowerCase() &&
        ['Pending', 'Accepted'].includes(booking.status)
    )

  const addStayToCart = (stayItem) => {
    if (!userCartKey) {
      showToast('Please login first to add a stay to your cart.', 'error')
      return false
    }
    if (hasActiveStayBooking(stayItem.id)) {
      showToast(`You already have an active booking for "${stayItem.name}"`, 'info')
      return false
    }
    const currentStays = stayCartsByUser[userCartKey] || []
    if (currentStays.some((item) => item.stayId === stayItem.id)) {
      showToast(`"${stayItem.name}" is already in your cart`, 'info')
      return true
    }
    setStayCartsByUser((prev) => ({
      ...prev,
      [userCartKey]: [
        ...(prev[userCartKey] || []),
        {
          stayId: stayItem.id,
          name: stayItem.name,
          location: stayItem.location,
          city: stayItem.city,
          rent: stayItem.rent,
          deposit: stayItem.deposit || stayItem.rent * 2,
          type: stayItem.type,
          image: stayItem.image,
          ownerName: stayItem.owner?.name || 'Property Owner',
          ownerEmail: stayItem.owner?.email || '',
        },
      ],
    }))
    showToast(`Added "${stayItem.name}" to cart!`)
    return true
  }

  const removeStayFromCart = (stayId) => {
    if (!userCartKey) return
    setStayCartsByUser((prev) => ({
      ...prev,
      [userCartKey]: (prev[userCartKey] || []).filter((item) => item.stayId !== stayId),
    }))
    showToast('Stay removed from cart', 'info')
  }

  const clearStayCart = () => {
    if (!userCartKey) return
    setStayCartsByUser((prev) => ({
      ...prev,
      [userCartKey]: [],
    }))
  }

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

  const deleteFoodOrder = async (orderId) => {
    await apiRequest(`/admin/orders/${orderId}/`, { method: 'DELETE' })
    setFoodOrders((prev) => prev.filter((order) => order.id !== orderId))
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
    if (hasActiveStayBooking(stay.id)) {
      throw new Error('You already have an active booking for this stay.')
    }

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
    if (userCartKey) {
      setStayCartsByUser((prev) => ({
        ...prev,
        [userCartKey]: (prev[userCartKey] || []).filter((item) => item.stayId !== stay.id),
      }))
    }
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

  const deleteStayBooking = async (bookingId) => {
    await apiRequest(`/admin/bookings/${bookingId}/`, { method: 'DELETE' })
    setStayBookings((prev) => prev.filter((booking) => booking.id !== bookingId))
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
        stayCart,
        stayBookings: visibleBookings,
        foodOrders: visibleOrders,
        loadingCatalog,
        toast,
        showToast,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        addStayToCart,
        removeStayFromCart,
        clearStayCart,
        hasActiveStayBooking,
        placeFoodOrder,
        cancelFoodOrder,
        deleteFoodOrder,
        updateFoodOrderStatus,
        createStayBooking,
        cancelStayBooking,
        deleteStayBooking,
        updateStayBookingStatus,
        addStay,
        updateStay,
        deleteStay,
        addFood,
        updateFood,
        deleteFood,
        refreshUserActivity: loadUserActivity,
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
