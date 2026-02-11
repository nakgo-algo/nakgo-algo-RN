import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import api from '../api'
import { User } from '../types'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isLoggedIn: boolean
  loginWithKakao: () => Promise<void>
  loginDemo: () => void
  logout: () => Promise<void>
  updateProfile: (updates: Partial<User>) => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    checkLoginStatus()
  }, [])

  const checkLoginStatus = async () => {
    const token = await api.getToken()
    if (!token) {
      setIsLoading(false)
      return
    }
    try {
      const data = await api.get('/auth/verify')
      setUser({ ...data.user, provider: 'kakao' })
    } catch {
      await api.clearToken()
    }
    setIsLoading(false)
  }

  // 카카오 로그인 (RN에서는 WebBrowser 기반 OAuth)
  const loginWithKakao = async () => {
    // TODO: expo-auth-session으로 카카오 OAuth 구현
    // 현재는 데모 로그인으로 대체
    loginDemo()
  }

  const loginDemo = () => {
    const demoUser: User = {
      id: 'demo_' + Date.now(),
      nickname: '낚시인' + Math.floor(Math.random() * 1000),
      profileImage: null,
      provider: 'demo',
    }
    setUser(demoUser)
  }

  const logout = async () => {
    const token = await api.getToken()
    if (token) {
      try {
        await api.post('/auth/logout')
      } catch {}
    }
    await api.clearToken()
    setUser(null)
  }

  const updateProfile = async (updates: Partial<User>) => {
    if (updates.nickname) {
      const token = await api.getToken()
      if (token) {
        try {
          const data = await api.put('/profile/nickname', { nickname: updates.nickname })
          setUser(prev => prev ? { ...prev, ...data } : null)
          return
        } catch {}
      }
    }
    setUser(prev => prev ? { ...prev, ...updates } : null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isLoggedIn: !!user,
        loginWithKakao,
        loginDemo,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
