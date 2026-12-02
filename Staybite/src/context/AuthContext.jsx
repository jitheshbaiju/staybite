import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { apiRequest, clearTokens, getAccessToken, setTokens } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [users, setUsers] = useState([])
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      if (!getAccessToken()) return null
      const stored = localStorage.getItem('staybite_user')
      if (stored) return JSON.parse(stored)
    } catch {
      // fallback
    }
    return null
  })
  const [authLoading, setAuthLoading] = useState(() => !!getAccessToken())

  // Sync user cache to localStorage
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('staybite_user', JSON.stringify(currentUser))
      } else {
        localStorage.removeItem('staybite_user')
      }
    } catch {
      // ignore storage errors
    }
  }, [currentUser])

  // Verify existing JWT token on initial load
  useEffect(() => {
    let active = true
    const verifySession = async () => {
      if (!getAccessToken()) {
        setAuthLoading(false)
        return
      }
      try {
        const user = await apiRequest('/auth/me/')
        if (active) setCurrentUser(user)
      } catch {
        clearTokens()
        if (active) setCurrentUser(null)
      } finally {
        if (active) setAuthLoading(false)
      }
    }
    verifySession()
    return () => {
      active = false
    }
  }, [])

  const loadAdminUsers = useCallback(async () => {
    if (currentUser?.role !== 'Admin') return
    try {
      const list = await apiRequest('/admin/users/')
      setUsers(Array.isArray(list) ? list : [])
    } catch {
      setUsers([])
    }
  }, [currentUser?.role])

  useEffect(() => {
    if (currentUser?.role !== 'Admin') return
    let active = true
    apiRequest('/admin/users/')
      .then((list) => {
        if (active) setUsers(Array.isArray(list) ? list : [])
      })
      .catch(() => {
        if (active) setUsers([])
      })
    return () => {
      active = false
    }
  }, [currentUser?.role])

  const login = async ({ email, password, role = '' }) => {
    const body = { email, password }
    if (role) body.role = role
    const data = await apiRequest('/auth/login/', {
      method: 'POST',
      auth: false,
      body,
    })
    setTokens(data.access, data.refresh)
    setCurrentUser(data.user)
    return data.user
  }

  const register = async ({ name, email, phone, password, role }) => {
    const data = await apiRequest('/auth/register/', {
      method: 'POST',
      auth: false,
      body: { name, email, phone, password, role: role || 'Customer' },
    })
    setTokens(data.access, data.refresh)
    setCurrentUser(data.user)
    return data.user
  }

  const logout = () => {
    clearTokens()
    localStorage.removeItem('staybite_user')
    setCurrentUser(null)
    setUsers([])
  }

  const updateProfile = async (updatedFields) => {
    if (!currentUser) return null
    const updated = await apiRequest('/auth/me/', {
      method: 'PATCH',
      body: updatedFields,
    })
    setCurrentUser(updated)
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
    return updated
  }

  const adminUpdateUser = async (userId, updatedFields) => {
    const updated = await apiRequest(`/admin/users/${userId}/`, {
      method: 'PATCH',
      body: updatedFields,
    })
    setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)))
    if (currentUser?.id === userId) {
      setCurrentUser(updated)
    }
    return updated
  }

  const adminDeleteUser = async (userId) => {
    await apiRequest(`/admin/users/${userId}/`, {
      method: 'DELETE',
    })
    setUsers((prev) => prev.filter((u) => u.id !== userId))
    if (currentUser?.id === userId) {
      logout()
    }
  }

  return (
    <AuthContext.Provider
      value={{
        users,
        currentUser,
        authLoading,
        login,
        register,
        logout,
        updateProfile,
        adminUpdateUser,
        adminDeleteUser,
        refreshUsers: loadAdminUsers,
        isAuthenticated: !!currentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
