import React, { useState } from 'react'
import { authService } from '@/services'
import { AuthContext } from './AuthContext'
import { TOKEN_KEY, USER_KEY } from '@/constants/storageKeys'

function parseAuthResponse(data) {
  const token = data?.token;

  // Support multiple backend response formats
  const rawUser =
    data?.userResponse ||
    data?.user ||
    data;

  const role = (rawUser?.role || rawUser?.userRole || rawUser?.type || 'USER')
    .toString()
    .toUpperCase();

  return {
    token,
    user: {
      ...rawUser,
      role,
    },
  };
}

// Restore the signed-in user saved by an earlier visit
function restoreUser() {
  try {
    const user = JSON.parse(localStorage.getItem(USER_KEY))
    if (!user || !localStorage.getItem(TOKEN_KEY)) return null
    return { ...user, role: (user.role || 'USER').toString().toUpperCase() }
  } catch {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(restoreUser)

  const login = async (email, password) => {
    const res = await authService.login(email, password)

    const { token, user } = parseAuthResponse(res.data)

    if (!token || !user?.role) {
      throw new Error('Invalid authentication response')
    }

    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))

    setUser(user)
    return user;
  }

  const register = async (data) => {
    await authService.register(data);
    return true;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }

  // Case-insensitive admin check — works with 'ADMIN', 'admin', 'Admin'
  const isAdmin = () => user?.role?.toUpperCase() === 'ADMIN'
  const isAuthenticated = () => !!user

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, isAdmin, isAuthenticated }}
    >
      {children}
    </AuthContext.Provider>
  )
}
