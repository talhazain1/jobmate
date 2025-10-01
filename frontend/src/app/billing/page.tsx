"use client"

import { http } from '@/lib/api'
import { API } from '@/lib/routes'

export default function BillingPage() {
  async function upgrade() {
    const { url } = await http.post<{ url: string }>(API.billing.checkout)
    window.location.href = url
  }
  async function manage() {
    const { url } = await http.post<{ url: string }>(API.billing.portal)
    window.location.href = url
  }
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Subscription & Billing</h1>
      <div className="space-x-2">
        <button className="bg-black text-white rounded px-4 py-2" onClick={upgrade}>Upgrade</button>
        <button className="border rounded px-4 py-2" onClick={manage}>Manage</button>
      </div>
      <ul className="list-disc pl-6 text-sm text-muted-foreground">
        <li>Basic: single upload, no PDF export</li>
        <li>Premium: multi-uploads, daily reports, PDF export</li>
      </ul>
    </div>
  )
} 