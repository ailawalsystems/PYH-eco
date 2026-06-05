'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { conversations, chatMessages, user as userTable } from '@/lib/db/schema'
import { eq, and, or, desc } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getOrCreateConversation(otherUserId: string) {
  const userId = await getUserId()

  if (userId === otherUserId) {
    throw new Error('Cannot create conversation with yourself')
  }

  // Check if conversation already exists
  const existing = await db
    .select()
    .from(conversations)
    .where(
      or(
        and(
          eq(conversations.participant1Id, userId),
          eq(conversations.participant2Id, otherUserId)
        ),
        and(
          eq(conversations.participant1Id, otherUserId),
          eq(conversations.participant2Id, userId)
        )
      )
    )
    .limit(1)

  if (existing.length > 0) {
    return existing[0].id
  }

  // Create new conversation
  const conversationId = crypto.randomUUID()
  await db.insert(conversations).values({
    id: conversationId,
    participant1Id: userId,
    participant2Id: otherUserId,
  })

  return conversationId
}

export async function sendMessage(conversationId: string, content: string) {
  const userId = await getUserId()

  // Verify user is part of the conversation
  const conversation = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, conversationId))
    .limit(1)

  if (!conversation.length) {
    throw new Error('Conversation not found')
  }

  if (
    conversation[0].participant1Id !== userId &&
    conversation[0].participant2Id !== userId
  ) {
    throw new Error('Unauthorized')
  }

  const messageId = crypto.randomUUID()
  await db.insert(chatMessages).values({
    id: messageId,
    conversationId,
    userId,
    content,
  })

  // Update last message timestamp
  await db
    .update(conversations)
    .set({ lastMessageAt: new Date() })
    .where(eq(conversations.id, conversationId))

  revalidatePath(`/messages/${conversationId}`)
  return { success: true, messageId }
}

export async function getConversationMessages(conversationId: string) {
  const userId = await getUserId()

  // Verify user is part of the conversation
  const conversation = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, conversationId))
    .limit(1)

  if (!conversation.length) {
    throw new Error('Conversation not found')
  }

  if (
    conversation[0].participant1Id !== userId &&
    conversation[0].participant2Id !== userId
  ) {
    throw new Error('Unauthorized')
  }

  const messages = await db
    .select({
      id: chatMessages.id,
      conversationId: chatMessages.conversationId,
      userId: chatMessages.userId,
      content: chatMessages.content,
      isRead: chatMessages.isRead,
      createdAt: chatMessages.createdAt,
      senderName: userTable.name,
      senderImage: userTable.image,
    })
    .from(chatMessages)
    .innerJoin(userTable, eq(chatMessages.userId, userTable.id))
    .where(eq(chatMessages.conversationId, conversationId))
    .orderBy(chatMessages.createdAt)

  return messages
}

export async function getConversations() {
  const userId = await getUserId()

  const convs = await db
    .select({
      id: conversations.id,
      participant1Id: conversations.participant1Id,
      participant2Id: conversations.participant2Id,
      lastMessageAt: conversations.lastMessageAt,
      createdAt: conversations.createdAt,
    })
    .from(conversations)
    .where(
      or(
        eq(conversations.participant1Id, userId),
        eq(conversations.participant2Id, userId)
      )
    )
    .orderBy(desc(conversations.lastMessageAt))

  // Get other participant details
  const result = []
  for (const conv of convs) {
    const otherUserId =
      conv.participant1Id === userId ? conv.participant2Id : conv.participant1Id

    const otherUser = await db
      .select()
      .from(userTable)
      .where(eq(userTable.id, otherUserId))
      .limit(1)

    // Get last message preview
    const lastMessage = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.conversationId, conv.id))
      .orderBy(desc(chatMessages.createdAt))
      .limit(1)

    result.push({
      id: conv.id,
      otherUserId,
      otherUserName: otherUser[0]?.name,
      otherUserEmail: otherUser[0]?.email,
      otherUserImage: otherUser[0]?.image,
      lastMessageAt: conv.lastMessageAt,
      lastMessageContent: lastMessage[0]?.content,
      lastMessageSenderId: lastMessage[0]?.userId,
      createdAt: conv.createdAt,
    })
  }

  return result
}

export async function markMessagesAsRead(conversationId: string) {
  const userId = await getUserId()

  // Verify user is part of the conversation
  const conversation = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, conversationId))
    .limit(1)

  if (!conversation.length) {
    throw new Error('Conversation not found')
  }

  if (
    conversation[0].participant1Id !== userId &&
    conversation[0].participant2Id !== userId
  ) {
    throw new Error('Unauthorized')
  }

  // Mark all unread messages from other user as read
  const otherUserId =
    conversation[0].participant1Id === userId
      ? conversation[0].participant2Id
      : conversation[0].participant1Id

  await db
    .update(chatMessages)
    .set({ isRead: true })
    .where(
      and(
        eq(chatMessages.conversationId, conversationId),
        eq(chatMessages.userId, otherUserId),
        eq(chatMessages.isRead, false)
      )
    )

  return { success: true }
}
