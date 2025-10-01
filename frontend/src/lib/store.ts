import { create } from 'zustand'

export type SessionState = {
  userId: string | null
  email: string | null
  subscription: 'basic' | 'premium' | null
  setSession: (s: Partial<Omit<SessionState, 'setSession'>>) => void
  clear: () => void
}

export const useSession = create<SessionState>((set) => ({
  userId: null,
  email: null,
  subscription: null,
  setSession: (s) => set((prev) => ({ ...prev, ...s })),
  clear: () => set({ userId: null, email: null, subscription: null }),
}))

export type UiState = {
  sidebarOpen: boolean
  setSidebarOpen: (v: boolean) => void
}
export const useUi = create<UiState>((set) => ({
  sidebarOpen: true,
  setSidebarOpen: (v) => set({ sidebarOpen: v }),
}))

export type ComposerState = {
  text: string
  attachments: File[]
  setText: (t: string) => void
  addAttachment: (f: File) => void
  removeAttachment: (index: number) => void
  clear: () => void
}
export const useComposer = create<ComposerState>((set) => ({
  text: '',
  attachments: [],
  setText: (t) => set({ text: t }),
  addAttachment: (f) => set((s) => ({ attachments: [...s.attachments, f] })),
  removeAttachment: (i) => set((s) => ({ attachments: s.attachments.filter((_, idx) => idx !== i) })),
  clear: () => set({ text: '', attachments: [] }),
}))

export type UploadState = {
  items: { id: string; name: string; progress: number; url?: string }[]
  upsert: (u: UploadState['items'][number]) => void
  remove: (id: string) => void
}
export const useUploads = create<UploadState>((set) => ({
  items: [],
  upsert: (u) => set((s) => {
    const i = s.items.findIndex((x) => x.id === u.id)
    if (i >= 0) {
      const copy = [...s.items]
      copy[i] = { ...copy[i], ...u }
      return { items: copy }
    }
    return { items: [...s.items, u] }
  }),
  remove: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id) })),
})) 