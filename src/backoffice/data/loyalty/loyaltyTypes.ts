/**
 * Loyalty System Types
 * TypeScript interfaces based on backend entity models from:
 * - backend/engagement-crm-service/loyalty/server/server-model/src/main/java/loyalty/model/config/Variant.java
 * - backend/engagement-crm-service/loyalty/admin/server-api/src/main/java/admin/loyalty/model/LoyaltySystem.java
 */

export interface LoyaltyXpVariant {
  id: number
  code: string // UUID
  name: string
  displayName: string
  abbreviation: string
  active: boolean
  xpExpirationDays: number | null
  iconUrlSm: string | null
  iconUrlLg: string | null
}

export type LoyaltySystemLevelType = 'NUMBERED' | 'NAMED' | 'TIME_BOXED'

export interface LoyaltySystem {
  id: number
  code: string // UUID
  name: string
  description: string | null
  type: LoyaltySystemLevelType
  active: boolean
  testOnly: boolean
  giveXpGoals: boolean
  xpFirstGoal: number | null
  xpEveryNextGoal: number | null
  xpVariantId: number
  xpVariantName: string
  levelCount: number
  locked: boolean
  popupReminderIntervalDays: number | null
  isTimeBoxed: boolean // derived from type
}

// Loyalty System Level (for editing)
export interface LoyaltySystemLevel {
  id: string
  internalName: string
  xpRequired: number
  xpMultiplier: number
  displayName?: string | null // for NAMED/TIME_BOXED
  displayNameShort?: string | null // for NAMED only
  iconUrlSm?: string | null // for NAMED/TIME_BOXED
  iconUrlLg?: string | null // for NAMED/TIME_BOXED
  private?: boolean
  subLevel?: boolean // for NAMED only with feature flag
  hasReward?: boolean // feature flag
  secondaryIconUrl?: string | null // feature flag
  // TIME_BOXED specific
  levelRetentionDays?: number | null
  xpAdvancement?: number | null
  frontendBuilderId?: string | null
  colorText?: string | null
  levelUpIconUrl?: string | null
  levelUpTitle?: string | null
  locked?: boolean
}

// Loyalty System Event (XP trigger)
export type LoyaltyEventType = 'purchase_trigger' | 'play_trigger'
export type LoyaltyEventCurrency = 'GC' | 'SC' | 'USD'

export interface LoyaltySystemEvent {
  name: string
  type: LoyaltyEventType
  xpPerBaseUnit: number
  currency: LoyaltyEventCurrency
  threshold?: number | null
  gameCodes?: string[] // for play_trigger only
  gameSuppliers?: string[] // for play_trigger only
  gameTypes?: string[] // for play_trigger only
}

// Loyalty System RTP
export interface LoyaltySystemRtp {
  code: string
  currency: 'GC' | 'SC'
  minRtp: number
  maxRtp: number
  xpModifier: number
  description?: string | null
}

// Loyalty System Placement
export interface LoyaltySystemPlacement {
  placementTemplateId: string
  theme: string
}

// Loyalty System Progress Encouragement
export interface LoyaltySystemProgressEncouragement {
  code: string
  progressThreshold: number // 0-1
  message: string
}

// Full Loyalty System Detail (for editing)
export interface LoyaltySystemDetail extends LoyaltySystem {
  detailsUrl?: string | null
  iconUrlSm?: string | null // for TIME_BOXED only
  iconUrlLg?: string | null // for TIME_BOXED only
  levels: LoyaltySystemLevel[]
  events: LoyaltySystemEvent[]
  placements: LoyaltySystemPlacement[]
  loyaltySystemRtps: LoyaltySystemRtp[]
  progressEncouragements?: LoyaltySystemProgressEncouragement[]
  levelUpToastIconUrl?: string | null
}
