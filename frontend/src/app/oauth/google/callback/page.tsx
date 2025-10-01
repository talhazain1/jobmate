"use client"

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { http } from '@/lib/api'
import { auth, getIdToken } from '@/lib/auth'
import { onAuthStateChanged } from 'firebase/auth'

export default function GoogleCallbackPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const code = searchParams.get('code')
        const error = searchParams.get('error')

        console.log('🔍 OAuth callback started:', { code: code?.substring(0, 20) + '...', error })

        if (error) {
          console.error('❌ OAuth error from Google:', error)
          setStatus('error')
          setMessage('Authorization was cancelled or failed.')
          return
        }

        if (!code) {
          console.error('❌ No authorization code received')
          setStatus('error')
          setMessage('No authorization code received.')
          return
        }

        // Check authentication state
        console.log('🔐 Checking auth state...')
        const currentUser = auth.currentUser
        console.log('👤 Current user:', { 
          uid: currentUser?.uid, 
          email: currentUser?.email,
          isAuthenticated: !!currentUser 
        })

        if (!currentUser) {
          console.log('⏳ No user found, waiting for auth state...')
          // Wait for auth state to be ready
          await new Promise((resolve) => {
            const unsubscribe = onAuthStateChanged(auth, (user) => {
              console.log('🔄 Auth state changed:', { uid: user?.uid, email: user?.email })
              if (user) {
                unsubscribe()
                resolve(user)
              }
            })
            // Timeout after 10 seconds
            setTimeout(() => {
              unsubscribe()
              resolve(null)
            }, 10000)
          })
        }

        // Get ID token to verify auth is working
        const token = await getIdToken()
        console.log('🎫 ID Token:', { hasToken: !!token, tokenLength: token?.length })

        if (!token) {
          throw new Error('User not authenticated. Please sign in first.')
        }

        // Send the authorization code to the backend
        console.log('📱 Sending auth code to backend...')
        const response = await http.post('/calendar/connect', {
          provider: 'GOOGLE',
          authCode: code
        })
        console.log('✅ Calendar connection response:', response)

        setStatus('success')
        setMessage('Google Calendar connected successfully!')
        
        // Redirect to calendar page after 2 seconds
        setTimeout(() => {
          router.push('/calendar')
        }, 2000)

      } catch (error: any) {
        console.error('❌ OAuth callback error:', error)
        console.error('Error details:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          message: error.message
        })
        setStatus('error')
        setMessage(error.response?.data?.message || error.message || 'Failed to connect calendar.')
      }
    }

    // Add a small delay to ensure auth is ready
    const timer = setTimeout(handleCallback, 1500)
    return () => clearTimeout(timer)
  }, [searchParams, router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
        <div className="text-center">
          {status === 'loading' && (
            <>
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Connecting Calendar</h2>
              <p className="text-gray-600">Please wait while we connect your Google Calendar...</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Success!</h2>
              <p className="text-gray-600 mb-4">{message}</p>
              <p className="text-sm text-gray-500">Redirecting to calendar...</p>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Connection Failed</h2>
              <p className="text-gray-600 mb-4">{message}</p>
              <button
                onClick={() => router.push('/calendar')}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Back to Calendar
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}