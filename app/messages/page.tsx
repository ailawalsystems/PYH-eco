'use server'

import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getConversations } from '@/app/actions/messages'
import AppLayout from '@/components/app-layout'
import Link from 'next/link'
import { MessageCircle, ArrowRight } from 'lucide-react'

export default async function MessagesPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect('/sign-in')
  }

  const conversations = await getConversations()

  return (
    <AppLayout>
      <div className="px-6 py-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-foreground mb-2">Messages</h1>
          <p className="text-muted-foreground mb-8">Direct messaging with your connections</p>

          {conversations.length === 0 ? (
            <div className="text-center py-12 border rounded-lg bg-card">
              <MessageCircle size={48} className="mx-auto text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No conversations yet</h3>
              <p className="text-muted-foreground mb-4">
                Start a conversation by connecting with other agents in your network.
              </p>
              <Link
                href="/friends"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Find Agents
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {conversations.map((conv) => (
                <Link
                  key={conv.id}
                  href={`/messages/${conv.id}`}
                  className="flex items-center gap-4 p-4 border rounded-lg bg-card hover:bg-accent transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{conv.otherUserName}</h3>
                    <p className="text-sm text-muted-foreground truncate">
                      {conv.lastMessageContent || 'No messages yet'}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs text-muted-foreground">
                      {conv.lastMessageAt
                        ? new Date(conv.lastMessageAt).toLocaleDateString()
                        : 'just now'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
