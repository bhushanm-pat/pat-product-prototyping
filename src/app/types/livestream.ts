/**
 * Livestream Types
 *
 * Types for the creator livestream feature (web-only).
 * Based on production patterns from:
 * - frontend/b2-playfame-ui streaming components
 * - frontend/patrianna-ui-features/packages/creators-core
 * - backend/creator-service livestream models
 *
 * @module types/livestream
 */

import type { Creator } from './creator'

/**
 * Stream status - matches backend StreamStatus enum
 */
export type StreamStatus = 'offline' | 'starting' | 'live' | 'ending' | 'ended'

/**
 * Play Together session status - matches production enum
 */
export type PlayTogetherStatus = 'inactive' | 'active' | 'paused' | 'ended'

/**
 * Play Together status reason - matches backend STATUS_REASON enum
 */
export type PlayTogetherStatusReason =
  | 'FINISHED'
  | 'CANCELLED'
  | 'INSUFFICIENT_FUNDS'
  | 'CONNECTION_LOST'
  | 'STREAM_STOPPED'
  | 'NOT_ALLOWED'
  | 'GAME_NOT_AVAILABLE'
  | 'INTERNAL_ERROR'
  | 'PLAY_AMOUNT_REDUCED'

/**
 * Currency type for Play Together (GC = Gold Coins, SC = Sweepstake Coins)
 */
export type PlayTogetherCurrency = 'GC' | 'SC'

/**
 * Play Together round stats - matches production PlayTogetherRoundStats
 */
export interface PlayTogetherRoundStats {
  /** Multiplier achieved in the round */
  multiplier: number
  /** Timestamp of the round */
  timestamp: number
  /** Win amount per currency */
  winPerCurrency: Record<PlayTogetherCurrency, number>
}

/**
 * Play Together allowed wagers - per currency
 */
export interface PlayTogetherWagerSettings {
  /** Allowed bet sizes for GC */
  GC: number[]
  /** Allowed bet sizes for SC */
  SC: number[]
}

/**
 * Default wager settings matching production playTogether.json
 */
export const DEFAULT_ROUND_OPTIONS = [10, 20, 50, 100, 200, 999] as const
export const DEFAULT_ALLOWED_WAGERS: PlayTogetherWagerSettings = {
  GC: [100, 250, 500, 1000, 2500, 5000, 10000],
  SC: [0.25, 0.5, 1.0, 2.5, 5.0, 10.0, 25.0],
}

/**
 * Chat message type - for different message styles
 */
export type ChatMessageType = 'message' | 'system' | 'tip' | 'follow' | 'gift'

/**
 * Chat message in the stream chat (CometChat-style)
 */
export interface StreamChatMessage {
  /** Unique message ID */
  id: string
  /** Message type */
  type: ChatMessageType
  /** Sender's display name */
  senderName: string
  /** Sender's avatar URL */
  senderAvatar?: string
  /** Message text content */
  text: string
  /** Timestamp (Unix ms) */
  timestamp: number
  /** Whether sender is a VIP */
  isVip?: boolean
  /** Whether sender is a subscriber */
  isSubscriber?: boolean
  /** Whether sender is a moderator */
  isModerator?: boolean
  /** Gift/tip amount (for tip/gift messages) */
  amount?: number
  /** Currency type for tips */
  currency?: 'GC' | 'SC'
}

/**
 * Viewer in the stream
 */
export interface StreamViewer {
  /** Viewer ID */
  id: string
  /** Display name */
  displayName: string
  /** Avatar URL */
  avatarUrl?: string
  /** Whether viewer is VIP */
  isVip?: boolean
  /** Whether viewer is following the creator */
  isFollowing?: boolean
  /** Join timestamp */
  joinedAt: number
}

/**
 * Play Together session data - matches production PlayTogetherSession
 */
export interface PlayTogetherSession {
  /** Session ID (sessionCode in production) */
  id: string
  /** Creator code */
  creatorCode: string
  /** Session status */
  status: PlayTogetherStatus
  /** Status reason for ended sessions */
  statusReason?: PlayTogetherStatusReason
  /** Error message if any */
  error?: string
  /** Game being played */
  gameCode: string
  /** Game title */
  gameTitle: string
  /** Game thumbnail URL */
  gameThumbnail: string
  /** Number of active participants */
  participantCount: number
  /** Max participants allowed */
  maxParticipants: number
  /** Creator's current bet amount */
  creatorBet: number
  /** User's selected bet amount */
  userBet: number
  /** User's selected rounds */
  userRounds: number
  /** Rounds played so far */
  roundsPlayed: number
  /** Total bet amount placed */
  totalBet: number
  /** Total win amount */
  totalWin: number
  /** Currency type */
  currency: PlayTogetherCurrency
  /** Session start time */
  startedAt: number
  /** Last win amount (for display) */
  lastWinAmount?: number
  /** Maximum multiplier achieved */
  maxMultiplier: number
  /** Multiplier history (recent rounds) */
  multiplierHistory: PlayTogetherRoundStats[]
  /** Allowed wagers for this session */
  allowedWagers: PlayTogetherWagerSettings
}

/**
 * Livestream data - represents a creator's live stream
 */
export interface Livestream {
  /** Stream ID */
  id: string
  /** Creator info */
  creator: Creator
  /** Stream status */
  status: StreamStatus
  /** Stream title */
  title: string
  /** Stream description (optional) */
  description?: string
  /** Category/game being played */
  category?: string
  /** Current viewer count */
  viewerCount: number
  /** Peak viewer count */
  peakViewerCount: number
  /** Stream start time (Unix ms) */
  startedAt: number
  /** Stream thumbnail URL */
  thumbnailUrl?: string
  /** Video source URL (for mock, this is the local MP4) */
  videoUrl: string
  /** Whether chat is enabled */
  chatEnabled: boolean
  /** Play Together session (if active) */
  playTogether?: PlayTogetherSession
  /** Recent chat messages */
  recentMessages: StreamChatMessage[]
  /** Featured viewers (top donors, mods, etc.) */
  featuredViewers: StreamViewer[]
}

/**
 * Livestream player state
 */
export interface PlayerState {
  /** Is video playing */
  isPlaying: boolean
  /** Is video muted */
  isMuted: boolean
  /** Volume level (0-1) */
  volume: number
  /** Is fullscreen */
  isFullscreen: boolean
  /** Current time in seconds */
  currentTime: number
  /** Duration in seconds */
  duration: number
  /** Is buffering */
  isBuffering: boolean
}

/**
 * Chat input state
 */
export interface ChatInputState {
  /** Current message text */
  message: string
  /** Is sending */
  isSending: boolean
  /** Is input focused */
  isFocused: boolean
}

/**
 * Get stream quality label based on viewer count
 */
export function getStreamQualityLabel(viewerCount: number): string {
  if (viewerCount >= 1000) return 'HD 1080p'
  if (viewerCount >= 500) return 'HD 720p'
  return '480p'
}

/**
 * Format viewer count for display
 */
export function formatViewerCount(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M`
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`
  }
  return count.toString()
}

/**
 * Get time elapsed since stream started
 */
export function getStreamDuration(startedAt: number, nowMs = Date.now()): string {
  const elapsed = Math.max(0, nowMs - startedAt)
  const hours = Math.floor(elapsed / (1000 * 60 * 60))
  const minutes = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((elapsed % (1000 * 60)) / 1000)

  if (hours > 0) {
    return `${String(hours)}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }
  return `${String(minutes)}:${seconds.toString().padStart(2, '0')}`
}
