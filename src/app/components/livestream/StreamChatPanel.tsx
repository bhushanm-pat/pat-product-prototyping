/**
 * StreamChatPanel Component
 *
 * Stream chat panel for the creator livestream.
 * Based on production @patrianna-payments/chats patterns.
 * Displays chat messages with different styles for VIPs, subscribers,
 * moderators, and special message types (tips, follows, gifts).
 *
 * @module livestream/StreamChatPanel
 */

import { useRef, useEffect, useCallback, memo } from 'react'
import { m, AnimatePresence } from 'motion/react'
import { cn } from '@/app/utils/cn'
import { useChatMessages, useChatInput, useCurrentStream } from '@/app/stores/features/useLivestreamStore'
import type { StreamChatMessage, ChatMessageType } from '@/app/types/livestream'

/* -----------------------------------------------------------------------------
 * Icons
 * -------------------------------------------------------------------------- */

function SendIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d='M2.01 21L23 12 2.01 3 2 10l15 2-15 2z' />
    </svg>
  )
}

function VipBadgeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 16 16' fill='currentColor' aria-hidden='true'>
      <path d='M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z' />
    </svg>
  )
}

function SubscriberBadgeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 16 16' fill='currentColor' aria-hidden='true'>
      <path d='M8 0a8 8 0 100 16A8 8 0 008 0zm3.5 7.5a.5.5 0 010 1h-7a.5.5 0 010-1h7z' />
      <path d='M8 4a.5.5 0 01.5.5v7a.5.5 0 01-1 0v-7A.5.5 0 018 4z' />
    </svg>
  )
}

function ModBadgeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 16 16' fill='currentColor' aria-hidden='true'>
      <path d='M8 0l2 4h4l-3 3 1 5-4-2-4 2 1-5-3-3h4l2-4z' />
    </svg>
  )
}

/* -----------------------------------------------------------------------------
 * Message Type Styling
 * -------------------------------------------------------------------------- */

function getMessageTypeStyle(type: ChatMessageType): string {
  switch (type) {
    case 'system':
      return 'stream-chat__message--system'
    case 'tip':
      return 'stream-chat__message--tip'
    case 'follow':
      return 'stream-chat__message--follow'
    case 'gift':
      return 'stream-chat__message--gift'
    default:
      return ''
  }
}

function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

/* -----------------------------------------------------------------------------
 * Chat Message Component
 * -------------------------------------------------------------------------- */

interface ChatMessageProps {
  message: StreamChatMessage
}

const ChatMessage = memo(function ChatMessage({ message }: ChatMessageProps) {
  const isSpecialMessage = message.type !== 'message'

  return (
    <m.div
      className={cn('stream-chat__message', getMessageTypeStyle(message.type))}
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2 }}
      layout
    >
      {/* Avatar for regular messages */}
      {!isSpecialMessage && message.senderAvatar && (
        <img src={message.senderAvatar} alt={message.senderName} className='stream-chat__avatar' />
      )}

      <div className='stream-chat__message-content'>
        {/* Sender name with badges */}
        <div className='stream-chat__sender'>
          {/* Badges */}
          {message.isModerator && <ModBadgeIcon className='stream-chat__badge stream-chat__badge--mod' />}
          {message.isVip && <VipBadgeIcon className='stream-chat__badge stream-chat__badge--vip' />}
          {message.isSubscriber && !message.isVip && (
            <SubscriberBadgeIcon className='stream-chat__badge stream-chat__badge--sub' />
          )}

          {/* Name */}
          <span
            className={cn(
              'stream-chat__sender-name',
              message.isVip && 'stream-chat__sender-name--vip',
              message.isModerator && 'stream-chat__sender-name--mod',
            )}
          >
            {message.senderName}
          </span>

          {/* Timestamp */}
          <span className='stream-chat__timestamp'>{formatTimestamp(message.timestamp)}</span>
        </div>

        {/* Message text */}
        <p className='stream-chat__text'>
          {message.text}
          {/* Amount for tips/gifts */}
          {Boolean(message.amount) && (
            <span className='stream-chat__amount'>
              {(message.amount ?? 0).toLocaleString()} {message.currency}
            </span>
          )}
        </p>
      </div>
    </m.div>
  )
})

/* -----------------------------------------------------------------------------
 * Chat Input Component
 * -------------------------------------------------------------------------- */

function ChatInput() {
  const inputRef = useRef<HTMLInputElement>(null)
  const { message, setChatInput, sendChatMessage, focusChatInput } = useChatInput()

  const handleSubmit = useCallback(
    (e: React.SyntheticEvent) => {
      e.preventDefault()
      sendChatMessage()
    },
    [sendChatMessage],
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        sendChatMessage()
      }
    },
    [sendChatMessage],
  )

  return (
    <form data-testid='stream-chat-panel-submit' className='stream-chat__input-form' onSubmit={handleSubmit}>
      <m.input
        ref={inputRef}
        type='text'
        className='stream-chat__input'
        placeholder='Send a message...'
        value={message}
        onChange={(e) => {
          setChatInput(e.target.value)
        }}
        onFocus={() => {
          focusChatInput(true)
        }}
        onBlur={() => {
          focusChatInput(false)
        }}
        onKeyDown={handleKeyDown}
        maxLength={500}
        aria-label='Chat message'
      />
      <m.button type='submit' className='stream-chat__send-btn' disabled={!message.trim()} aria-label='Send message'>
        <SendIcon className='stream-chat__send-icon' />
      </m.button>
    </form>
  )
}

/* -----------------------------------------------------------------------------
 * Chat Header Component
 * -------------------------------------------------------------------------- */

function ChatHeader() {
  const currentStream = useCurrentStream()

  if (!currentStream) return null

  return (
    <div className='stream-chat__header'>
      <span className='stream-chat__header-title'>Live Chat</span>
      <span className='stream-chat__header-viewers'>{currentStream.viewerCount.toLocaleString()} watching</span>
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Main Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Stream Chat Panel mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function StreamChatPanel() {
  const messagesRef = useRef<HTMLDivElement>(null)
  const chatMessages = useChatMessages()
  const currentStream = useCurrentStream()

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight
    }
  }, [chatMessages])

  if (!currentStream) {
    return (
      <div className='stream-chat stream-chat--loading'>
        <div className='stream-chat__loading'>Loading chat...</div>
      </div>
    )
  }

  if (!currentStream.chatEnabled) {
    return (
      <div className='stream-chat stream-chat--disabled'>
        <div className='stream-chat__disabled-message'>Chat is disabled for this stream</div>
      </div>
    )
  }

  return (
    <div className='stream-chat'>
      <ChatHeader />

      {/* Messages container */}
      <div ref={messagesRef} className='stream-chat__messages scrollbar-hide'>
        <AnimatePresence mode='popLayout'>
          {chatMessages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
        </AnimatePresence>
      </div>

      {/* Input */}
      <ChatInput />
    </div>
  )
}
