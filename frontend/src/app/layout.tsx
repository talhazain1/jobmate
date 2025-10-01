import '@/styles/globals.css'
import { ReactNode } from 'react'
import { Providers } from '@/components/providers'
import { Navbar } from '@/components/navbar'

export const metadata = {
  title: 'JobMate',
  description: 'Work sessions with AI copilot',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          <Navbar />
          <main className="container py-6">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  )
}
