import { create } from 'zustand'
import { User } from 'firebase/auth'

export type SessionState = {
  user: User | null
  idToken: string | null
  loading: boolean
  setUser: (user: User | null) => void
  setIdToken: (token: string | null) => void
  setLoading: (loading: boolean) => void
  clear: () => void
}

export const useSession = create<SessionState>((set) => ({
  user: null,
  idToken: null,
  loading: true,
  setUser: (user) => set({ user }),
  setIdToken: (idToken) => set({ idToken }),
  setLoading: (loading) => set({ loading }),
  clear: () => set({ user: null, idToken: null, loading: false }),
}))
