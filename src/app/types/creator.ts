/**
 * Creator Types
 *
 * Based on frontend implementation:
 * - frontend/b2-playfame-ui/src/store/types/CreatorsModule.ts
 * - frontend/patrianna-ui-features/packages/creators-core/open-api-types/client/models/StreamingCreatorInfo.ts
 * - frontend/patrianna-ui-features/packages/creators-core/src/containers/CreatorsSwimlane/
 */

// Deal types are shared between app and backoffice domains
import type { DealPeriod } from '@/shared/types/deal'
export type { DealPeriod, DealValidationResult } from '@/shared/types/deal'

/**
 * Social media link for creator profiles
 */
export interface SocialLink {
  /** Platform identifier */
  platform: 'twitter' | 'instagram' | 'tiktok' | 'facebook' | 'youtube'
  /** URL to the social profile */
  url: string
  /** Display label (optional, defaults to platform name) */
  label?: string
}

/**
 * Full Creator profile information
 * Matches the production Creator type from CreatorsModule.ts
 *
 * @see frontend/b2-playfame-ui/src/store/types/CreatorsModule.ts
 */
export interface Creator {
  /** Unique creator code identifier */
  code: string
  /** Remote code in format "1abcb0a0/1111190647711" */
  remoteCode?: string
  /** Creator's handle (e.g., "@staceyslots") */
  handle: string
  /** Display name shown on the profile */
  displayName: string
  /** Creator bio/description */
  description: string
  /** URL to creator's avatar image */
  avatarImageUrl: string | null
  /** URL to creator's banner image */
  bannerImageUrl: string | null
  /** Number of followers */
  followersCount?: number
  /** Number of referrals */
  referralsCount?: number
  /** Deal ID for affiliate tracking (1+ enables earnings display) */
  dealId?: number
  /** Full deal history for this creator – ordered oldest-first */
  dealHistory?: DealPeriod[]
  /** false means it's a test account */
  visible?: boolean
  /** false means it's not a creator account anymore */
  active?: boolean
  /** true means streams are in test mode */
  streamsInTestMode?: boolean
  /** Social media links */
  socialLinks?: SocialLink[]
  /** Landing page URL */
  landingUrl?: string
  /** Chat enabled for this creator */
  chatEnabled?: boolean
  /** Chat group code */
  chatGroupCode?: string
}

/**
 * Streaming creator information
 * Matches the production StreamingCreatorInfo type
 */
export interface StreamingCreatorInfo {
  /** Creator's handle (e.g., "@staceyslots") */
  handle: string
  /** Display name shown on the card */
  displayName: string
  /** Unique creator code identifier */
  creatorCode: string
  /** URL to creator's avatar image */
  avatarImageUrl: string
  /** Start time of the stream (Unix timestamp in milliseconds) */
  startAt?: number
  /** Whether the creator is currently live */
  live: boolean
  /** Whether the current user is following this creator */
  isFollowing?: boolean
}

/**
 * Check if a stream is upcoming (scheduled but not yet started)
 */
export function isStreamUpcoming(
  creator: StreamingCreatorInfo,
  isLive: boolean,
  isStartingSoon: boolean,
  nowMs = Date.now(),
): boolean {
  return !isLive && !isStartingSoon && creator.startAt != null && creator.startAt > nowMs
}

/**
 * Check if a stream is starting soon (within 15 minutes)
 */
export function isStreamStartingSoon(creator: StreamingCreatorInfo, nowMs = Date.now()): boolean {
  if (creator.startAt == null || creator.live) return false
  const fifteenMinutes = 15 * 60 * 1000
  return creator.startAt > nowMs && creator.startAt - nowMs <= fifteenMinutes
}
