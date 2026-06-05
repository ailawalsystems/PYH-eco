'use client'

import { useState, useRef, useEffect } from 'react'
import { sendMessage } from '@/app/actions/messages'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function MessageInput({ conversationId }: { conversationId: string }) {
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-expand textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px'
    }
  }, [message])

  async function handleSend() {
    if (!message.trim()) return

    setIsLoading(true)
    try {
      await sendMessage(conversationId, message)
      setMessage('')
      
      // Scroll to bottom
      setTimeout(() => {
        window.scrollTo(0, document.body.scrollHeight)
      }, 100)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to send message')
    }
    setIsLoading(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex gap-2">
      <textarea
        ref={textareaRef}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type a message... (Shift+Enter for new line)"
        className="flex-1 resize-none rounded-lg border border-input bg-background px-4 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        rows={1}
      />
      <Button
        onClick={handleSend}
        disabled={isLoading || !message.trim()}
        className="gap-2"
      >
        <Send size={18} />
        <span className="hidden sm:inline">Send</span>
      </Button>
    </div>
  )
}
