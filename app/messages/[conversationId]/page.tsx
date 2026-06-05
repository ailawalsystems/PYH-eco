'use server'

import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getConversationMessages, markMessagesAsRead } from '@/app/actions/messages'
import AppLayout from '@/components/app-layout'
import MessageInput from '@/components/message-input'
import MessageBubble from '@/components/message-bubble'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ conversationId: string }>
}) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect('/sign-in')
  }

  const { conversationId } = await params

  try {
    const messages = await getConversationMessages(conversationId)
    
    // Mark messages as read
    await markMessagesAsRead(conversationId)

    // Get other user info from first message
    const otherUser = messages.length > 0 ? {
      name: messages[0].senderName,
      image: messages[0].senderImage,
    } : null

    return (
      <AppLayout>
        <div className="flex flex-col h-screen max-w-2xl mx-auto">
          {/* Header */}
          <div className="border-b bg-card p-4 flex items-center gap-4">
            <Link href="/messages" className="hover:bg-muted p-2 rounded-lg transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <div className="flex-1">
              <h1 className="font-semibold">{otherUser?.name || 'Conversation'}</h1>
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-muted-foreground">No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isOwn={message.userId === session.user.id}
                />
              ))
            )}
          </div>

          {/* Input Area */}
          <div className="border-t bg-card p-4">
            <MessageInput conversationId={conversationId} />
          </div>
        </div>
      </AppLayout>
    )
  } catch (error) {
    redirect('/messages')
  }
}
