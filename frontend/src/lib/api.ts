import { getValidIdToken, forceRefreshIdTokenOnce, logout } from '@/lib/auth'
import { useRouter } from 'next/navigation'

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000'

export type ApiOptions = RequestInit & { auth?: boolean }

function joinBaseURL(input: RequestInfo): string {
  if (typeof input === 'string') {
    return input.startsWith('http') ? input : `${BASE_URL}${input}`
  }
  return input.toString()
}

export async function apiFetch(input: RequestInfo, init: RequestInit = {}): Promise<Response> {
  const token = await getValidIdToken()
  
  const headers: Record<string, string> = {
    ...(init.headers as Record<string, string> | undefined),
  }
  
  // Only set Content-Type to application/json if body is not FormData
  if (!(init.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(joinBaseURL(input), {
    ...init,
    headers,
  })

  // Handle 401 with token refresh
  if (res.status === 401 && token) {
    try {
      await forceRefreshIdTokenOnce()
      const retryToken = await getValidIdToken()
      
      if (retryToken) {
        const retryHeaders = { ...headers, Authorization: `Bearer ${retryToken}` }
        const retry = await fetch(joinBaseURL(input), {
          ...init,
          headers: retryHeaders,
        })
        
        if (retry.status === 401) {
          // Still unauthorized after refresh, logout user
          await logout()
          if (typeof window !== 'undefined') {
            window.location.href = '/'
          }
          throw new Error('Unauthorized - please sign in again')
        }
        
        return retry
      }
    } catch (error) {
      console.error('Token refresh failed:', error)
      await logout()
      if (typeof window !== 'undefined') {
        window.location.href = '/'
      }
      throw new Error('Session expired - please sign in again')
    }
  }

  return res
}

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const res = await apiFetch(path, options)
  
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `Request failed: ${res.status}`)
  }
  
  const contentType = res.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    return (await res.json()) as T
  }
  return (await res.text()) as unknown as T
}

export const http = {
  get: <T>(p: string) => api<T>(p, { method: 'GET' }),
  post: <T>(p: string, body?: unknown) => api<T>(p, { 
    method: 'POST', 
    body: body instanceof FormData ? body : JSON.stringify(body ?? {})
  }),
  put: <T>(p: string, body?: unknown) => api<T>(p, { 
    method: 'PUT', 
    body: body instanceof FormData ? body : JSON.stringify(body ?? {})
  }),
  patch: <T>(p: string, body?: unknown) => api<T>(p, { 
    method: 'PATCH', 
    body: body instanceof FormData ? body : JSON.stringify(body ?? {})
  }),
  del: <T>(p: string) => api<T>(p, { method: 'DELETE' }),
}
