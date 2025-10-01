"use client"

import { WithAuthGuard } from '@/components/WithAuthGuard'
import { useState, useEffect } from 'react'
import { User, Bell, CreditCard, Settings, Shield, LogOut } from 'lucide-react'
import { http } from '@/lib/api'
import { useSession } from '@/lib/session'
import { signOut } from '@/lib/auth'

interface UserProfile {
  id: string
  email: string
  displayName?: string
  tier: 'BASIC' | 'PREMIUM'
  notifPrefs: {
    push: boolean
    email: boolean
    sms: boolean
  }
  stripeCustomerId?: string
}

interface Subscription {
  id: string
  status: 'ACTIVE' | 'CANCELLED' | 'PAST_DUE'
  tier: 'BASIC' | 'PREMIUM'
  currentPeriodEnd: string
}

function ProfilePage() {
  const { user } = useSession()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const profileResponse = await http.get<UserProfile>('/users/me')
      setProfile(profileResponse)
      
      // Fetch subscription if user has one
      if (profileResponse.stripeCustomerId) {
        try {
          const subscriptionResponse = await http.get<Subscription>('/billing/subscription')
          setSubscription(subscriptionResponse)
        } catch (error) {
          console.log('No active subscription')
        }
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!profile) return
    
    setSaving(true)
    try {
      const response = await http.patch<UserProfile>(`/users/${profile.id}`, updates)
      setProfile(response)
    } catch (error) {
      console.error('Failed to update profile:', error)
    } finally {
      setSaving(false)
    }
  }

  const updateNotificationPreferences = async (notifPrefs: any) => {
    await updateProfile({ notifPrefs })
  }

  const createCheckoutSession = async (tier: 'BASIC' | 'PREMIUM') => {
    try {
      const priceId = tier === 'PREMIUM' ? 'price_premium' : 'price_basic'
      const response = await http.post<{url: string}>('/billing/checkout', { priceId })
      window.location.href = response.url
    } catch (error) {
      console.error('Failed to create checkout session:', error)
    }
  }

  const handleSignOut = async () => {
    await signOut()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Profile</h1>
        <p className="text-gray-600">Manage your account and preferences</p>
      </div>

      {/* Tabs */}
      <div className="border-b">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'profile', name: 'Profile', icon: User },
            { id: 'notifications', name: 'Notifications', icon: Bell },
            { id: 'billing', name: 'Billing', icon: CreditCard },
            { id: 'security', name: 'Security', icon: Shield },
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.name}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="bg-white border rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Profile Information</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={profile?.email || ''}
                disabled
                className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 text-gray-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Email cannot be changed. Contact support if needed.
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Display Name
              </label>
              <input
                type="text"
                value={profile?.displayName || ''}
                onChange={(e) => updateProfile({ displayName: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your display name"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Plan
              </label>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  profile?.tier === 'PREMIUM' 
                    ? 'bg-purple-100 text-purple-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {profile?.tier || 'BASIC'}
                </span>
                {profile?.tier === 'BASIC' && (
                  <button
                    onClick={() => createCheckoutSession('PREMIUM')}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    Upgrade to Premium
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div className="bg-white border rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Notification Preferences</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Push Notifications</h4>
                <p className="text-sm text-gray-600">
                  Get notified about reminders, calendar events, and AI suggestions
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile?.notifPrefs?.push || false}
                  onChange={(e) => updateNotificationPreferences({
                    ...profile?.notifPrefs,
                    push: e.target.checked
                  })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Email Notifications</h4>
                <p className="text-sm text-gray-600">
                  Receive daily summaries and important updates via email
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile?.notifPrefs?.email || false}
                  onChange={(e) => updateNotificationPreferences({
                    ...profile?.notifPrefs,
                    email: e.target.checked
                  })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">SMS Notifications</h4>
                <p className="text-sm text-gray-600">
                  Get urgent reminders and alerts via text message
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile?.notifPrefs?.sms || false}
                  onChange={(e) => updateNotificationPreferences({
                    ...profile?.notifPrefs,
                    sms: e.target.checked
                  })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Billing Tab */}
      {activeTab === 'billing' && (
        <div className="bg-white border rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Billing & Subscription</h3>
          
          {subscription ? (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-green-900">
                      {subscription.tier} Plan
                    </h4>
                    <p className="text-sm text-green-700">
                      Status: {subscription.status}
                    </p>
                    <p className="text-sm text-green-700">
                      Next billing: {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                    Active
                  </span>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button className="border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
                  Manage Subscription
                </button>
                <button className="border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
                  Download Invoice
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <p className="text-gray-600">
                You're currently on the free Basic plan. Upgrade to Premium for advanced features.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Plan */}
                <div className="border rounded-lg p-6">
                  <h4 className="text-lg font-semibold mb-2">Basic Plan</h4>
                  <p className="text-3xl font-bold mb-4">Free</p>
                  <ul className="space-y-2 text-sm text-gray-600 mb-6">
                    <li>✓ Up to 3 projects</li>
                    <li>✓ Basic AI chat</li>
                    <li>✓ Notes and reminders</li>
                    <li>✓ Calendar integration</li>
                    <li>✗ Advanced AI features</li>
                    <li>✗ File uploads</li>
                    <li>✗ Priority support</li>
                  </ul>
                  <button
                    disabled
                    className="w-full bg-gray-100 text-gray-400 py-2 px-4 rounded-lg cursor-not-allowed"
                  >
                    Current Plan
                  </button>
                </div>
                
                {/* Premium Plan */}
                <div className="border-2 border-blue-500 rounded-lg p-6 relative">
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                      Recommended
                    </span>
                  </div>
                  <h4 className="text-lg font-semibold mb-2">Premium Plan</h4>
                  <p className="text-3xl font-bold mb-4">
                    $9.99<span className="text-lg font-normal text-gray-600">/month</span>
                  </p>
                  <ul className="space-y-2 text-sm text-gray-600 mb-6">
                    <li>✓ Unlimited projects</li>
                    <li>✓ Advanced AI chat with tools</li>
                    <li>✓ Voice notes transcription</li>
                    <li>✓ File upload & PDF parsing</li>
                    <li>✓ Calendar sync</li>
                    <li>✓ Priority notifications</li>
                    <li>✓ Priority support</li>
                  </ul>
                  <button
                    onClick={() => createCheckoutSession('PREMIUM')}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Upgrade to Premium
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="bg-white border rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Security Settings</h3>
          
          <div className="space-y-6">
            <div>
              <h4 className="font-medium mb-2">Authentication</h4>
              <p className="text-sm text-gray-600 mb-4">
                You're signed in with Firebase Authentication. Your account is secure.
              </p>
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-800">
                    Account Verified
                  </span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Data & Privacy</h4>
              <p className="text-sm text-gray-600 mb-4">
                Your data is encrypted and stored securely. We never share your personal information.
              </p>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                Download Your Data
              </button>
            </div>
            
            <div className="border-t pt-6">
              <h4 className="font-medium mb-2 text-red-700">Danger Zone</h4>
              <p className="text-sm text-gray-600 mb-4">
                Once you sign out, you'll need to sign in again to access your account.
              </p>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
      
      {saving && (
        <div className="fixed bottom-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg">
          Saving changes...
        </div>
      )}
    </div>
  )
}

export default function Page() {
  return (
    <WithAuthGuard>
      <ProfilePage />
    </WithAuthGuard>
  )
}
