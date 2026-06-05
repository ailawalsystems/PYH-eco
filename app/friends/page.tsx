'use server'

import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getFriends, getPendingRequests, getSuggestedFriends } from '@/app/actions/friends'
import FriendCard from '@/components/friend-card'
import FriendRequestCard from '@/components/friend-request-card'
import SuggestedFriendCard from '@/components/suggested-friend-card'
import AppLayout from '@/components/app-layout'
import { Users, Mail, UserPlus } from 'lucide-react'

export default async function FriendsPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect('/sign-in')
  }

  const [friends, pendingRequests, suggestedFriends] = await Promise.all([
    getFriends(),
    getPendingRequests(),
    getSuggestedFriends(12),
  ])

  return (
    <AppLayout>
      <div className="px-6 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold text-foreground mb-2">Network</h1>
          <p className="text-muted-foreground mb-8">Connect with real estate professionals</p>

          <Tabs defaultValue="friends" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="friends" className="gap-2">
              <Users size={18} />
              <span className="hidden sm:inline">Friends</span>
              {friends.length > 0 && (
                <span className="ml-2 px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-full">
                  {friends.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="requests" className="gap-2">
              <Mail size={18} />
              <span className="hidden sm:inline">Requests</span>
              {pendingRequests.length > 0 && (
                <span className="ml-2 px-2 py-0.5 text-xs bg-orange-100 text-orange-800 rounded-full">
                  {pendingRequests.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="discover" className="gap-2">
              <UserPlus size={18} />
              <span className="hidden sm:inline">Discover</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="friends" className="mt-6">
            {friends.length === 0 ? (
              <div className="text-center py-12">
                <Users size={48} className="mx-auto text-muted-foreground mb-4 opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No connections yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start building your professional network by discovering and connecting with other agents.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {friends.map((friend) => (
                  <FriendCard key={friend.id} friend={friend} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="requests" className="mt-6">
            {pendingRequests.length === 0 ? (
              <div className="text-center py-12">
                <Mail size={48} className="mx-auto text-muted-foreground mb-4 opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No pending requests</h3>
                <p className="text-muted-foreground">
                  You&apos;re all caught up! Check the Discover tab to connect with more agents.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingRequests.map((request) => (
                  <FriendRequestCard key={request.id} request={request} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="discover" className="mt-6">
            {suggestedFriends.length === 0 ? (
              <div className="text-center py-12">
                <UserPlus size={48} className="mx-auto text-muted-foreground mb-4 opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No more suggestions</h3>
                <p className="text-muted-foreground">
                  You&apos;ve connected with everyone! Keep an eye on this section for new agents.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {suggestedFriends.map((agent) => (
                  <SuggestedFriendCard key={agent.id} agent={agent} />
                ))}
              </div>
            )}
          </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  )
}
