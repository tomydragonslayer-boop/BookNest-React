import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContextCore'
import { api, getRefreshToken, setAuthTokens } from '../services/api'

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [isAuthLoading, setIsAuthLoading] = useState(Boolean(getRefreshToken()))

  useEffect(() => {
    let isCurrent = true

    const restoreSession = async () => {
      if (!getRefreshToken()) {
        setIsAuthLoading(false)
        return
      }

      try {
        const session = await api.refreshSession()

        if (session?.accessToken) {
          setAuthTokens(session)
        }

        if (isCurrent) {
          setUser(session?.user || null)
        }
      } catch {
        setAuthTokens()

        if (isCurrent) {
          setUser(null)
        }
      } finally {
        if (isCurrent) {
          setIsAuthLoading(false)
        }
      }
    }

    restoreSession()

    return () => {
      isCurrent = false
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const session = await api.login(credentials)
    setAuthTokens(session)
    setUser(session.user)
    return session.user
  }, [])

  const register = useCallback(async (profile) => {
    const session = await api.register(profile)
    setAuthTokens(session)
    setUser(session.user)
    return session.user
  }, [])

  const uploadProfileImage = useCallback(async (file) => {
    const updatedUser = await api.uploadProfileImage(file)
    setUser(updatedUser)
    return updatedUser
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } catch {
      // Local logout should still complete if the token is already invalid.
    }

    setAuthTokens()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAuthLoading,
      login,
      register,
      uploadProfileImage,
      logout,
    }),
    [isAuthLoading, login, logout, register, uploadProfileImage, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
