'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { friends, agents, user as userTable } from '@/lib/db/schema'
import { eq, and, or, ne, not, inArray } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

async function getAgentId() {
  const userId = await getUserId()
  const agent = await db
    .select()
    .from(agents)
    .where(eq(agents.userId, userId))
    .limit(1)

  if (!agent.length) {
    throw new Error('Agent profile not found')
  }
  return agent[0].id
}

export async function sendFriendRequest(friendUserId: string) {
  const userId = await getUserId()

  if (userId === friendUserId) {
    throw new Error('Cannot send friend request to yourself')
  }

  // Check if already friends or request pending
  const existing = await db
    .select()
    .from(friends)
    .where(
      or(
        and(
          eq(friends.userId, userId),
          eq(friends.friendId, friendUserId)
        ),
        and(
          eq(friends.userId, friendUserId),
          eq(friends.friendId, userId)
        )
      )
    )
    .limit(1)

  if (existing.length > 0) {
    throw new Error('Friend request already exists or you are already friends')
  }

  const friendId = crypto.randomUUID()
  await db.insert(friends).values({
    id: friendId,
    userId,
    friendId: friendUserId,
    status: 'pending',
  })

  revalidatePath('/friends')
  return { success: true }
}

export async function acceptFriendRequest(requestId: string) {
  const userId = await getUserId()

  const request = await db
    .select()
    .from(friends)
    .where(eq(friends.id, requestId))
    .limit(1)

  if (!request.length) {
    throw new Error('Friend request not found')
  }

  if (request[0].friendId !== userId) {
    throw new Error('Unauthorized')
  }

  if (request[0].status !== 'pending') {
    throw new Error('Request already processed')
  }

  await db
    .update(friends)
    .set({ status: 'accepted', updatedAt: new Date() })
    .where(eq(friends.id, requestId))

  revalidatePath('/friends')
  return { success: true }
}

export async function declineFriendRequest(requestId: string) {
  const userId = await getUserId()

  const request = await db
    .select()
    .from(friends)
    .where(eq(friends.id, requestId))
    .limit(1)

  if (!request.length) {
    throw new Error('Friend request not found')
  }

  if (request[0].friendId !== userId && request[0].userId !== userId) {
    throw new Error('Unauthorized')
  }

  await db.delete(friends).where(eq(friends.id, requestId))

  revalidatePath('/friends')
  return { success: true }
}

export async function removeFriend(friendId: string) {
  const userId = await getUserId()

  const friendship = await db
    .select()
    .from(friends)
    .where(
      or(
        and(
          eq(friends.userId, userId),
          eq(friends.friendId, friendId)
        ),
        and(
          eq(friends.userId, friendId),
          eq(friends.friendId, userId)
        )
      )
    )
    .limit(1)

  if (!friendship.length) {
    throw new Error('Friendship not found')
  }

  await db.delete(friends).where(eq(friends.id, friendship[0].id))

  revalidatePath('/friends')
  return { success: true }
}

export async function getFriends() {
  const userId = await getUserId()

  const userFriends = await db
    .select()
    .from(friends)
    .where(
      and(
        or(
          eq(friends.userId, userId),
          eq(friends.friendId, userId)
        ),
        eq(friends.status, 'accepted')
      )
    )

  // Get friend details one by one
  const result = []
  for (const friendship of userFriends) {
    const otherUserId = friendship.userId === userId ? friendship.friendId : friendship.userId

    const friendUserData = await db
      .select()
      .from(userTable)
      .where(eq(userTable.id, otherUserId))
      .limit(1)

    const friendAgentData = await db
      .select()
      .from(agents)
      .where(eq(agents.userId, otherUserId))
      .limit(1)

    result.push({
      id: friendship.id,
      friendId: otherUserId,
      friendName: friendUserData[0]?.name || '',
      friendEmail: friendUserData[0]?.email || '',
      friendImage: friendUserData[0]?.image,
      agentId: friendAgentData[0]?.id,
      companyName: friendAgentData[0]?.companyName,
      verificationStatus: friendAgentData[0]?.verificationStatus,
      bio: friendAgentData[0]?.bio,
    })
  }

  return result
}

export async function getPendingRequests() {
  const userId = await getUserId()

  return db
    .select({
      id: friends.id,
      userId: friends.userId,
      friendId: friends.friendId,
      status: friends.status,
      createdAt: friends.createdAt,
      senderName: userTable.name,
      senderEmail: userTable.email,
      senderImage: userTable.image,
      agentId: agents.id,
      companyName: agents.companyName,
      verificationStatus: agents.verificationStatus,
      bio: agents.bio,
    })
    .from(friends)
    .innerJoin(userTable, eq(userTable.id, friends.userId))
    .leftJoin(agents, eq(agents.userId, userTable.id))
    .where(
      and(
        eq(friends.friendId, userId),
        eq(friends.status, 'pending')
      )
    )
}

export async function getSuggestedFriends(limit = 10) {
  const userId = await getUserId()

  // Get all agents except current user
  const allAgents = await db
    .select({
      id: agents.id,
      userId: userTable.id,
      userName: userTable.name,
      userEmail: userTable.email,
      userImage: userTable.image,
      companyName: agents.companyName,
      phoneNumber: agents.phoneNumber,
      verificationStatus: agents.verificationStatus,
      bio: agents.bio,
    })
    .from(agents)
    .innerJoin(userTable, eq(agents.userId, userTable.id))
    .where(ne(agents.userId, userId))
    .limit(limit * 2) // Get more to filter out existing connections

  // Get existing connections from both directions
  const existingConnections = await db
    .select({
      userId: friends.userId,
      friendId: friends.friendId,
    })
    .from(friends)
    .where(
      or(
        eq(friends.userId, userId),
        eq(friends.friendId, userId)
      )
    )

  // Collect all connected user IDs from both directions
  const connectedIds = existingConnections.flatMap((c) =>
    c.userId === userId ? [c.friendId] : [c.userId]
  )

  // Filter out already connected users
  return allAgents
    .filter((agent) => !connectedIds.includes(agent.userId))
    .slice(0, limit)
}
