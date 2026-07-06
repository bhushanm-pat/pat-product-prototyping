/**
 * Instant Offer (Backoffice) Types
 * Independent types for the campaign management UI.
 * Domain separation: these are NOT imported from playfame types.
 */

/** Per-campaign guardrail settings */
export interface BOInstantOfferSettings {
  cooldownMinutes: number
  dailyCap: number
  totalCap: number | null
  /** How long an offer is held for the user to come online and see it (hours, 1-168) */
  validityWindowHours: number
  claimExpirySeconds: number
}

/**
 * Offer config for a single tier within a campaign.
 * Tiers are ordered by array position and based on the user's last purchase price.
 * Each tier's lower bound is the previous tier's upper bound (0 for the first tier).
 * Lower bound can be raised above the previous tier's upper bound to create a gap.
 * All product values come from the linked purchase offer template.
 */
export interface BOTierOfferConfig {
  lowerBound: number
  upperBound: number
  linkedOfferTemplateCode: string
  title: string
  tagline: string
  ttlSeconds: number
}

/** An instant offer campaign */
export interface BOInstantOfferCampaign {
  id: number
  /** UUID the system generates on first save. The CRM uses this value as `campaignCode` on every trigger call. Read-only for admins. Empty string until the campaign is saved for the first time. */
  code: string
  name: string
  startDate: string
  endDate: string | null
  isActive: boolean
  settings: BOInstantOfferSettings
  tierConfigs: BOTierOfferConfig[]
  createdAt: string
  modifiedAt: string
  createdBy: string
}

/** Available purchase offer template (for the linked template dropdown) */
export interface BOPurchaseOfferOption {
  code: string
  price: number
  currency: string
  label: string
}
