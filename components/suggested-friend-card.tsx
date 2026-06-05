'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { sendFriendRequest } from '@/app/actions/friends'
import { UserPlus, Building2 } from 'lucide-react'

interface SuggestedFriendCardProps {
  agent: {
    userId: string
    id: string
    userName: string
    userEmail: string
    userImage?: string
    companyName?: string
    phoneNumber?: string
    verificationStatus?: string
    bio?: string
  }
}

export default function SuggestedFriendCard({ agent }: SuggestedFriendCardProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isRequested, setIsRequested] = useState(false)

  async function handleSendRequest() {
    setIsLoading(true)
    try {
      await sendFriendRequest(agent.userId)
      setIsRequested(true)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to send request')
    }
    setIsLoading(false)
  }

  return (
    <div className="border rounded-lg p-4 bg-card hover:shadow-md transition-shadow">
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-semibold">{agent.userName}</h3>
          {agent.verificationStatus === 'verified' && (
            <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-0.5 rounded-full">
              Verified
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground">{agent.userEmail}</p>

        {agent.companyName && (
          <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
            <Building2 size={14} />
            <span>{agent.companyName}</span>
          </div>
        )}

        {agent.phoneNumber && (
          <p className="text-sm text-muted-foreground mt-1">{agent.phoneNumber}</p>
        )}

        {agent.bio && (
          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{agent.bio}</p>
        )}
      </div>

      <Button
        onClick={handleSendRequest}
        disabled={isLoading || isRequested}
        className="w-full gap-2 bg-blue-600 hover:bg-blue-700"
      >
        <UserPlus size={16} />
        {isRequested ? 'Request Sent' : 'Add Friend'}
      </Button>
    </div>
  )
}
