'use client'

export default function MessageBubble({
  message,
  isOwn,
}: {
  message: {
    id: string
    content: string
    createdAt: Date | string
    senderName: string | null
    senderImage: string | null
  }
  isOwn: boolean
}) {
  const createdAt = typeof message.createdAt === 'string' 
    ? new Date(message.createdAt)
    : message.createdAt

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
          isOwn
            ? 'bg-blue-600 text-white rounded-br-none'
            : 'bg-muted text-foreground rounded-bl-none'
        }`}
      >
        <p className="break-words text-sm">{message.content}</p>
        <p
          className={`text-xs mt-1 ${
            isOwn ? 'text-blue-100' : 'text-muted-foreground'
          }`}
        >
          {createdAt.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </div>
  )
}
