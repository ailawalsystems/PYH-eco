'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { acceptFriendRequest, declineFriendRequest } from '@/app/actions/friends'
import { CheckCircle2, XCircle, Building2 } from 'lucide-react'

interface FriendRequestCardProps {
  request: {
    id: string
    senderName: string
    senderEmail: string
    senderImage?: string
    companyName?: string
    verificationStatus?: string
    bio?: string
  }
}

export default function FriendRequestCard({ request }: FriendRequestCardProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isAccepted, setIsAccepted] = useState(false)

  async function handleAccept() {
    setIsLoading(true)
    try {
      await acceptFriendRequest(request.id)
      setIsAccepted(true)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to accept request')
    }
    setIsLoading(false)
  }

  async function handleDecline() {
    setIsLoading(true)
    try {
      await declineFriendRequest(request.id)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to decline request')
    }
    setIsLoading(false)
  }

  if (isAccepted) {
    return (
      <div className="border rounded-lg p-4 bg-card hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold truncate">{request.senderName}</h3>
              {request.verificationStatus === 'verified' && (
                <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0">
                  Verified
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground truncate">{request.senderEmail}</p>

            {request.companyName && (
              <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
                <Building2 size={14} />
                <span className="truncate">{request.companyName}</span>
              </div>
            )}

            {request.bio && (
              <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{request.bio}</p>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
          <CheckCircle2 size={18} className="text-green-600 flex-shrink-0" />
          <span className="text-sm font-medium text-green-800">Connection accepted!</span>
        </div>
      </div>
    )
  }

  return (
    <div className="border rounded-lg p-4 bg-card hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold truncate">{request.senderName}</h3>
            {request.verificationStatus === 'verified' && (
              <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0">
                Verified
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground truncate">{request.senderEmail}</p>

          {request.companyName && (
            <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
              <Building2 size={14} />
              <span className="truncate">{request.companyName}</span>
            </div>
          )}

          {request.bio && (
            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{request.bio}</p>
          )}
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        <Button
          size="sm"
          onClick={handleAccept}
          disabled={isLoading}
          className="flex-1 bg-blue-600 hover:bg-blue-700"
        >
          Accept
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={handleDecline}
          disabled={isLoading}
          className="flex-1"
        >
          Decline
        </Button>
      </div>
    </div>
  )
}
