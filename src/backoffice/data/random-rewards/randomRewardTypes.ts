/**
 * Random Reward Types
 * TypeScript interfaces based on backend entity models from:
 * - backend/engagement-crm-service/random-reward/server/server-model/src/main/java/randomreward/model/RandomRewardTemplate.java
 */

export interface RandomRewardTemplate {
  id: number
  code: string // UUID
  name: string
  displayName: string
  displayNameShort: string
  displayTagline: string | null
  active: boolean
  test: boolean
  available: boolean
  prizeTableId: number
  prizeTableName: string
  miniGameTypeId: number
  miniGameType: string
  miniGameThemeId: number | null
  miniGameThemeName: string | null
  placementTypes: string[] // e.g., ['LOBBY', 'SHOP']
  timeLimited: boolean
  availableFrom: string | null
  availableTo: string | null
  expiresAfterHours: number
  limitPerDay: number | null
  limitTotal: number | null
  issuedPerDay: number
  issuedTotal: number
  termsUrl: string | null
  // Icons & Images
  iconSmallClosed: string | null
  iconLargeClosed: string | null
  iconSmallOpen: string | null
  iconLargeOpen: string | null
  shopIconSmall: string | null
  shopIconLarge: string | null
  rewardDrawerIconSmall: string | null
  rewardDrawerIconLarge: string | null
  createdAt: string
  modifiedAt: string
}

export interface RandomRewardInstance {
  id: number
  code: string // UUID
  templateCode: string
  templateName: string
  accountId: string
  status: 'ASSIGNED' | 'PLAYED' | 'EXPIRED' | 'CLAIMED'
  expiresAt: string
  createdAt: string
}

export interface RandomRewardPrizeTable {
  id: number
  code: string
  name: string
  itemCount: number
  totalWeight: number
  templatesUsing: number
  createdAt: string
  modifiedAt: string
}

// ============================================================================
// Prize Table Items (from RandomRewardsPrizesContainer.rsx in retool)
// ============================================================================

/**
 * Reward types for prize table items
 * Based on feature_key values from GetPrizeTypesQuery
 */
export type PrizeRewardType = 'no_win' | 'gc_coin' | 'sc_coin' | 'free_spin' | 'purchase_offer' | 'xp_variant'

/**
 * Individual reward within a prize item
 * Structure based on GenerateRandomPrizeTable.js and PrizeItemsTableToAdd columns
 */
export interface PrizeReward {
  prizeTypeId: number
  name: string
  type: PrizeRewardType
  // Coin rewards
  gcAmount?: number
  scAmount?: number
  // Free spin rewards
  bonusCode?: string
  productCode?: string
  supplierCode?: string
  count?: number
  betValue?: number
  // Purchase offer rewards
  offerCode?: string
  discount?: number
  // XP rewards
  xpAmount?: number
}

/**
 * Prize item within a prize table
 * From PrizeItemsTableToAdd columns: code, name, rank, probability, prizes
 * Constraints: 3-8 items, probabilities must sum to exactly 100.000
 */
export interface PrizeItem {
  id: number
  code: string
  name: string
  rank: number
  probability: number
  rewards: PrizeReward[]
}

/**
 * Extended prize table with items for detailed editing
 */
export interface RandomRewardPrizeTableDetail extends RandomRewardPrizeTable {
  items: PrizeItem[]
}
