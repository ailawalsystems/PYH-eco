'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { removeFriend } from '@/app/actions/friends'
import { UserMinus, Building2, MessageCircle } from 'lucide-react'
import Link from 'next/link'

interface FriendCardProps {
  friend: {
    id: string
    friendId: string
    friendName: string
    friendEmail: string
    friendImage?: string
    companyName?: string
    verificationStatus?: string
    bio?: string
  }
}

export default function FriendCard({ friend }: FriendCardProps) {
  const [isLoading, setIsLoading] = useState(false)

  async function handleRemove() {
    if (!confirm('Are you sure you want to remove this friend?')) return

    setIsLoading(true)
    try {
      await removeFriend(friend.friendId)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to remove friend')
    }
    setIsLoading(false)
  }

  return (
    <div className="border rounded-lg p-4 bg-card hover:shadow-md transition-shadow">
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-semibold">{friend.friendName}</h3>
          {friend.verificationStatus === 'verified' && (
            <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-0.5 rounded-full">
              Verified
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground">{friend.friendEmail}</p>

        {friend.companyName && (
          <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
            <Building2 size={14} />
            <span>{friend.companyName}</span>
          </div>
        )}

        {friend.bio && (
          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{friend.bio}</p>
        )}
      </div>

      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 gap-2"
          asChild
        >
          <Link href={`/messages?friendId=${friend.friendId}`}>
            <MessageCircle size={16} />
            Message
          </Link>
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={handleRemove}
          disabled={isLoading}
          className="text-destructive hover:text-destructive"
        >
          <UserMinus size={16} />
        </Button>
      </div>
    </div>
  )
}
