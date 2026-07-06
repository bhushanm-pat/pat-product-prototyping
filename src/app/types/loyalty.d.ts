// Loyalty Dialog Types
import type { AnimationType } from '../animations/revealAnimations'

/**
 * Level type determines how the level is displayed:
 * - NAMED: Shows level name (e.g., "Rising Star", "Gold Member") — PlayFame
 * - NUMBERED: Shows level number with badge (e.g., "12", "25")
 * - TIME_BOXED: Time-limited tiers that reset — MegaBonanza
 */
export type LevelType = 'NAMED' | 'NUMBERED' | 'TIME_BOXED'

/**
 * XP variant information for the loyalty system
 */
export interface XPVariant {
  /** Full name of the XP currency (e.g., "FamePoints") */
  variantName: string
  /** Abbreviated name (e.g., "FP") */
  variantAbbreviation: string
  /** Small icon URL */
  iconUrlSm?: string
  /** Large icon URL */
  iconUrlLg?: string
}

/**
 * Level information for current or next level
 */
export interface LoyaltyLevel {
  /** Level rank number */
  rank: number
  /** Level name (e.g., "Newcomer", "Rising Star") */
  name: string
  /** URL to level badge icon */
  icon: string
  /** Small icon URL for progress bar */
  iconSmall?: string
  /** XP required to reach this level */
  xpRequired?: number
}

/**
 * Props for the LoyaltyDialog component
 * Based on native PlayFame LoyaltyProgressModalContent
 */
export interface LoyaltyDialogProps {
  /** Whether the dialog is open */
  isOpen: boolean
  /** Callback when dialog is closed */
  onClose: () => void

  // Level Data
  /** Type of level display (NAMED or NUMBERED) */
  levelType: LevelType
  /** Current level information */
  levelCurrent: LoyaltyLevel
  /** Next level information */
  levelNext: LoyaltyLevel

  // Progress Data
  /** Progress percentage toward next level (0-100) */
  progressPercentage: number
  /** Number of decimal places for percentage display */
  percentageDecimals?: number

  // XP Data
  /** Current XP amount */
  xpCurrent: number
  /** XP variant/currency information */
  xpVariant: XPVariant

  // Timeboxed loyalty (MB)
  /** Expiry timestamp for TIME_BOXED loyalty tiers (ms since epoch) */
  levelExpiresAt?: number

  // Optional URLs
  /** URL for "Learn More" link - if not provided, button won't show */
  detailsUrl?: string
  /** Terms and conditions URL */
  termsUrl?: string

  // Images
  /** Header title image (Fame Club logo) */
  headerImageSrc?: string
  /** Starlight/decorative background image */
  starlightImageSrc?: string

  // Animation
  /** Animation type to use for reveal animation */
  animationType?: AnimationType
  /** Optional additional CSS class */
  className?: string
}

/**
 * Props for the LoyaltyLevelIcon component
 */
export interface LoyaltyLevelIconProps {
  /** URL to the badge icon image */
  iconSrc: string
  /** Alt text for accessibility */
  alt?: string
  /** Size variant */
  size?: 'sm' | 'md' | 'lg'
  /** Optional additional CSS class */
  className?: string
}

/**
 * Props for the LoyaltyProgressBar component
 */
export interface LoyaltyProgressBarProps {
  /** Progress percentage (0-100) */
  percentage: number
  /** Number of decimal places for percentage display */
  percentageDecimals?: number
  /** Next level icon image URL */
  nextLevelIconSrc: string
  /** Alt text for next level icon */
  nextLevelAlt?: string
  /** Optional additional CSS class */
  className?: string
}

/**
 * Props for the LoyaltyCurrentLevelCard component
 */
export interface LoyaltyCurrentLevelCardProps {
  /** Level type (NAMED or NUMBERED) */
  levelType: LevelType
  /** Current level information */
  levelCurrent: LoyaltyLevel
  /** Next level information */
  levelNext: LoyaltyLevel
  /** Progress percentage */
  progressPercentage: number
  /** Percentage decimal places */
  percentageDecimals?: number
  /** Starlight background image URL */
  starlightImageSrc?: string
  /** Optional additional CSS class */
  className?: string
}

/**
 * Props for the LoyaltyXPCard component
 */
export interface LoyaltyXPCardProps {
  /** Current XP amount */
  xpCurrent: number
  /** XP variant information */
  xpVariant: XPVariant
  /** Optional additional CSS class */
  className?: string
}
