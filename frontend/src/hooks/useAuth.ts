"use client"

import { useEffect, useState } from 'react'
import { onAuth } from '@/lib/auth'
import { useSession } from '@/lib/store'

export function useAuth() {
  const setSession = useSession((s) => s.setSession)
  const clear = useSession((s) => s.clear)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const unsub = onAuth((user) => {
      if (user) {
        setSession({ userId: user.uid, email: user.email ?? null })
      } else {
        clear()
      }
      setReady(true)
    })
    return () => unsub()
  }, [setSession, clear])

  return { ready }
} 