'use server'

import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { getAgentProfile } from '@/app/actions/agents'
import AppLayout from '@/components/app-layout'

export default async function AgentDashboard() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect('/sign-in?redirect=/agent')
  }

  const agentProfile = await getAgentProfile()
  if (!agentProfile) {
    redirect('/agent/setup')
  }

  return (
    <AppLayout>
      <div className="px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-6">Agent Dashboard</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="border rounded-lg p-4 bg-card">
              <h3 className="font-semibold mb-2">Active Listings</h3>
              <p className="text-2xl font-bold">0</p>
            </div>
            <div className="border rounded-lg p-4 bg-card">
              <h3 className="font-semibold mb-2">Open Deals</h3>
              <p className="text-2xl font-bold">0</p>
            </div>
            <div className="border rounded-lg p-4 bg-card">
              <h3 className="font-semibold mb-2">Commission Pending</h3>
              <p className="text-2xl font-bold">₦0.00</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-8 md:grid-cols-4">
            <a href="/properties" className="flex flex-col items-center gap-2 p-4 rounded-lg border hover:bg-accent transition-colors">
              <div className="text-2xl font-bold">0</div>
              <div className="text-xs text-muted-foreground text-center">Properties</div>
            </a>
            <a href="/deals" className="flex flex-col items-center gap-2 p-4 rounded-lg border hover:bg-accent transition-colors">
              <div className="text-2xl font-bold">0</div>
              <div className="text-xs text-muted-foreground text-center">Deals</div>
            </a>
            <a href="/friends" className="flex flex-col items-center gap-2 p-4 rounded-lg border hover:bg-accent transition-colors">
              <div className="text-2xl font-bold">0</div>
              <div className="text-xs text-muted-foreground text-center">Connections</div>
            </a>
            <div className="flex flex-col items-center gap-2 p-4 rounded-lg border">
              <div className="text-2xl font-bold text-primary">₦0</div>
              <div className="text-xs text-muted-foreground text-center">Earned</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <a href="/properties/new">
              <Button className="w-full">List New Property</Button>
            </a>
            <a href="/friends">
              <Button variant="outline" className="w-full">Find Agents</Button>
            </a>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
