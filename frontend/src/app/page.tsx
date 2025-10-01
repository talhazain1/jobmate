"use client"

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signInSchema } from '@/lib/validators'
import { signInWithEmail, signInWithGoogle } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { z } from 'zod'
import { useState, useEffect } from 'react'
import { useSession } from '@/lib/session'

export default function Page() {
  const router = useRouter()
  const { user, loading } = useSession()
  const [error, setError] = useState<string | null>(null)
  
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
  })

  // Redirect authenticated users to projects
  useEffect(() => {
    if (!loading && user) {
      router.push('/projects')
    }
  }, [user, loading, router])

  async function onSubmit(values: z.infer<typeof signInSchema>) {
    setError(null)
    try {
      await signInWithEmail(values.email, values.password)
      router.push('/projects')
    } catch (e: any) {
      setError(e.message || 'Sign-in failed')
    }
  }

  async function onGoogle() {
    setError(null)
    try {
      await signInWithGoogle()
      router.push('/projects')
    } catch (e: any) {
      setError(e.message || 'Sign-in failed')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  if (user) {
    return null // Will redirect
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <input className="w-full border rounded px-3 py-2" placeholder="Email" type="email" {...register('email')} />
        <input className="w-full border rounded px-3 py-2" placeholder="Password" type="password" {...register('password')} />
        {error && <p className="text-red-600 text-sm" role="alert">{error}</p>}
        <button className="w-full bg-black text-white rounded px-4 py-2 disabled:opacity-50" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <button className="w-full border rounded px-4 py-2" onClick={onGoogle} aria-label="Sign in with Google">Continue with Google</button>
    </div>
  )
}
