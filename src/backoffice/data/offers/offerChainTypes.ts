/**
 * Chain Offer Types
 * TypeScript interfaces based on backend entity models from:
 * - backend/engagement-crm-service/offerchain/server/server-model/src/main/java/offerchain/model/OfferChainTemplate.java
 * - backend/engagement-crm-service/offerchain/server/server-model/src/main/java/offerchain/model/OfferChainInstance.java
 */

export interface OfferChainTemplate {
  id: number
  code: string // UUID
  name: string
  displayName: string
  displayNameShort: string
  displayTagline: string | null
  displayDescription: string | null
  isActive: boolean
  isTest: boolean
  isHidden: boolean
  isTimeLimited: boolean
  availableFrom: string | null
  availableTo: string | null
  expiresAfterDays: number | null
  expiresAfterHours: number
  mapTypeName: string // e.g., "List", "Figma Map", "Dynamic Figma"
  placementTypes: string[] // e.g., ["LOBBY", "VIP_ROOM"]
  mapItemCount: number // number of steps
  createdAt: string
  modifiedAt: string
}

export type OfferChainInstanceStatus = 'SCHEDULED' | 'ASSIGNED' | 'COMPLETED' | 'RETRACTED' | 'EXPIRED' | 'REPLACED'

export interface OfferChainInstance {
  id: number
  code: string // UUID
  templateCode: string
  templateName: string
  accountId: string
  status: OfferChainInstanceStatus
  currentStep: number
  totalSteps: number
  availableFrom: string
  expiresAt: string
  createdAt: string
  modifiedAt: string
}

// ============================================================================
// Chain Offers Extended Types (from ChainOffersTemplatesContainer.rsx)
// ============================================================================

/**
 * Map Type for chain offers (SEQUENTIAL, LIST, etc.)
 * From GetChainOffersMapTypesQuery
 */
export interface ChainOfferMapType {
  id: number
  code: string
  name: string
  featureKey: string
}

/**
 * Chain Offer Theme for placements
 * From GetChainOffersMapThemeQuery
 */
export interface ChainOfferTheme {
  id: number
  code: string
  name: string
}

/**
 * Chain Offer Placement Type
 * From GetChainOffersPlacementTypesQuery
 */
export interface ChainOfferPlacementType {
  id: number
  code: string
  name: string
  featureKey: string
}

/**
 * Placement configuration within a template
 */
export interface ChainOfferPlacement {
  placementTypeId: number
  themeId: number
}

/**
 * Map item type - FREE, PURCHASE, or MULTIPLE_PURCHASE
 */
export type ChainOfferMapItemType = 'FREE' | 'PURCHASE' | 'MULTIPLE_PURCHASE'

/**
 * Reward detail within a map item (matching RewardItemsModuleShin structure)
 */
export interface ChainOfferRewardDetail {
  type: 'gc_coin' | 'sc_coin' | 'free_spin' | 'xp_variant' | 'purchase_offer' | 'random_reward' | 'cards' | 'external'
  gcAmount?: number
  scAmount?: number
  // Free spin fields
  gameCode?: string
  bonusCodePrefix?: string
  supplierCode?: string
  count?: number
  betValue?: number
  // XP fields
  variantCode?: string
  xpAmount?: number
  // Purchase offer fields
  offerCode?: string
  /** Integer percentage 0-100 (e.g. `25` = 25% off). */
  discountPercentage?: number
  // Random reward fields
  randomRewardCode?: string
  // Cards / external — payload TBD, chips currently render label only
}

// ============================================================================
// Figma Map Types (for MN-3777: Chain Offers Figma Theming)
// ============================================================================

/**
 * Figma theme images at template level (MN-4385)
 * Required when mapTypeCode is 'figma_map'
 */
export interface FigmaThemeImages {
  headerActiveImageUrl: string | null
  headerSuccessImageUrl: string | null
  headerFailImageUrl: string | null
}

/**
 * Figma offer images for each map item (MN-4387)
 * State-specific images for offer display
 */
export interface FigmaOfferImages {
  lockedImageUrl: string | null
  unlockedImageUrl: string | null
  claimedImageUrl: string | null
}

/**
 * Figma button icons for each map item (MN-4387)
 * Optional state-specific button icons
 */
export interface FigmaButtonIcons {
  defaultIconUrl: string | null
  hoverIconUrl: string | null
  activeIconUrl: string | null
  disabledIconUrl: string | null
  claimedIconUrl: string | null
}

/**
 * Map item within a chain offer template
 * From COMapItemForm in ChainOffersTemplatesContainer.rsx
 */
export interface ChainOfferMapItem {
  id: string
  position: number
  name: string
  type: ChainOfferMapItemType
  // Reward configuration (for FREE type)
  rewardDetails: ChainOfferRewardDetail[]
  // Legacy reward fields (kept for backwards compatibility)
  gcAmount?: number
  scAmount?: number
  freeSpinsAmount?: number
  freeSpinsGameId?: string | null
  freeSpinsValue?: number
  freeSpinsBetLevel?: number
  // Purchase offer (for PURCHASE type)
  purchaseOfferTemplateCode?: string | null
  // Translatable text fields (Spree map types)
  displayTagline?: string | null
  displayDescription?: string | null
  displayTitle?: string | null
  // Translatable icon fields (Spree map types)
  largeOpenIconUrl?: string | null
  smallDoneIconUrl?: string | null
  largeDoneIconUrl?: string | null
  smallOpenIconUrl?: string | null
  backgroundImageUrl?: string | null
  // Figma Map fields - shown when mapTypeCode is 'figma_map'
  figmaOfferImages?: FigmaOfferImages
  figmaButtonIcons?: FigmaButtonIcons
}

/**
 * Extended Chain Offer Template with all form fields
 * Matches the full structure from ChainOffersTemplatesContainer.rsx
 */
export interface ChainOfferTemplateDetail extends OfferChainTemplate {
  // Display fields (extended)
  displayDescriptionShort: string | null
  // Icons
  iconSmall: string | null
  iconLarge: string | null
  iconInbox: string | null
  arrowImgUrl: string | null
  termUrl: string | null
  // Placements configuration
  placements: ChainOfferPlacement[]
  // Map configuration
  mapTypeCode: string
  mapThemeCode: string
  // Map params (for LIST type)
  mapListHeader?: string | null
  mapListItemBackgrounds?: string[]
  // Figma Map fields - shown when mapTypeCode is 'figma_map'
  figmaThemeImages?: FigmaThemeImages
  figmaJsonConfig?: string | null
  // Figma header/background images at template level
  figmaBackgroundImage?: string | null
  // Dynamic Figma fields - theme reference when mapTypeCode is 'dynamic_figma'
  figmaThemeId?: number | null
  // Map items
  items: ChainOfferMapItem[]
}
