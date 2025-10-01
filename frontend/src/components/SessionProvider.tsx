"use client"

import { useEffect } from 'react'
import { onAuth, onIdToken, initAuthPersistence } from '@/lib/auth'
import { useSession } from '@/lib/session'

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setIdToken, setLoading, clear } = useSession()

  useEffect(() => {
    // Initialize auth persistence
    initAuthPersistence()

    // Subscribe to auth state changes
    const unsubscribeAuth = onAuth((user) => {
      setUser(user)
      if (!user) {
        setIdToken(null)
        setLoading(false)
      }
    })

    // Subscribe to ID token changes
    const unsubscribeToken = onIdToken(async (user) => {
      if (user) {
        try {
          const token = await user.getIdToken()
          setIdToken(token)
        } catch (error) {
          console.error('Failed to get ID token:', error)
          setIdToken(null)
        }
      } else {
        setIdToken(null)
      }
      setLoading(false)
    })

    return () => {
      unsubscribeAuth()
      unsubscribeToken()
    }
  }, [setUser, setIdToken, setLoading])

  return <>{children}</>
}
