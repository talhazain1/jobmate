"use client"

import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient'
import { SessionProvider } from './SessionProvider'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
      <SessionProvider>
        {children}
      </SessionProvider>
      </SessionProvider>
    </QueryClientProvider>
  )
}
