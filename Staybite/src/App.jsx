import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { AppProvider, useApp } from './context/AppContext'
import { ChatProvider } from './context/ChatContext'

// Common Components
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import ChatbotWidget from './components/ChatbotWidget'

// Pages
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Accommodation from './pages/Accommodation'
import StayDetails from './pages/StayDetails'
import Food from './pages/Food'
import FoodDetails from './pages/FoodDetails'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import StayBooking from './pages/StayBooking'
import UserDashboard from './pages/UserDashboard'
import MyBookingsOrders from './pages/MyBookingsOrders'
import CookDashboard from './pages/CookDashboard'
import OwnerDashboard from './pages/OwnerDashboard'
import About from './pages/About'
import Contact from './pages/Contact'
import AdminDashboard from './pages/AdminDashboard'
import CustomerChatPage from './pages/CustomerChatPage'

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

// Global Toast Banner
function GlobalToast() {
  const { toast } = useApp()
  if (!toast) return null

  return (
    <div className={`toast-container toast-${toast.type || 'success'}`}>
      <div className="toast-icon">
        {toast.type === 'error' ? '⚠️' : toast.type === 'info' ? 'ℹ️' : '✓'}
      </div>
      <span className="toast-text">{toast.message}</span>
    </div>
  )
}

function MainLayout() {
  return (
    <div className="app-layout">
      <Navbar />
      <GlobalToast />
      <main className="app-main-content">
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/accommodation" element={<Accommodation />} />
          <Route
            path="/accommodation/:id"
            element={
              <ProtectedRoute>
                <StayDetails />
              </ProtectedRoute>
            }
          />
          <Route path="/food" element={<Food />} />
          <Route
            path="/food/:id"
            element={
              <ProtectedRoute>
                <FoodDetails />
              </ProtectedRoute>
            }
          />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <Cart />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chat"
            element={
              <ProtectedRoute>
                <CustomerChatPage />
              </ProtectedRoute>
            }
          />

          {/* Protected Pages */}
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/book-stay/:id"
            element={
              <ProtectedRoute>
                <StayBooking />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bookings-orders"
            element={
              <ProtectedRoute>
                <MyBookingsOrders />
              </ProtectedRoute>
            }
          />

          {/* Role-Specific Portals */}
          <Route
            path="/cook-dashboard"
            element={
              <ProtectedRoute allowedRoles={['Home Cook']}>
                <CookDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner-dashboard"
            element={
              <ProtectedRoute allowedRoles={['Property Owner']}>
                <OwnerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Fallback route */}
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <ChatbotWidget />
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProvider>
          <ChatProvider>
            <ScrollToTop />
            <MainLayout />
          </ChatProvider>
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
