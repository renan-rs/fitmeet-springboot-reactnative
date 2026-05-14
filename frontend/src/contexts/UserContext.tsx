import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { useAuth } from './AuthContext'
import userService from '@/services/userService'
import type { UserProfile } from '@/types'

interface UserContextValue {
  user: UserProfile | null
  refreshUser: () => Promise<void>
}

const UserContext = createContext<UserContextValue | null>(null)

export function UserProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const [user, setUser] = useState<UserProfile | null>(null)

  async function refreshUser() {
    const profile = await userService.getProfile()
    setUser(profile)
  }

  useEffect(() => {
    if (isAuthenticated) {
      refreshUser()
    } else {
      setUser(null)
    }
  }, [isAuthenticated])

  return (
    <UserContext.Provider value={{ user, refreshUser }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const ctx = useContext(UserContext)
  if (!ctx) throw new Error('useUser precisa ser usado dentro do UserProvider')
  return ctx
}
