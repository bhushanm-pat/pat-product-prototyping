/**
 * Chain Offer Theme Form Helpers
 *
 * Types, constants, validation, and auto-fill logic for the theme editor.
 */

import type { TabDefinition } from '@/backoffice/retool/shared/ui'
import type { ChainOfferFigmaTheme, ChainOfferThemeOffer } from '@/backoffice/data/offers/chainOfferThemeTypes'
import type { TranslationAdapter } from '@/backoffice/lib/translationAdapter'

// =============================================================================
// Form Data Types
// =============================================================================

export interface ChainOfferThemeOfferFormData {
  offerKey: string
  lockedImageUrl: string
  unlockedImageUrl: string
  claimedImageUrl: string
  foregroundLockedImageUrl: string
  foregroundUnlockedImageUrl: string
  foregroundClaimedImageUrl: string
  buttonDefaultIconUrl: string
  buttonHoverIconUrl: string
  buttonActiveIconUrl: string
  buttonDisabledIconUrl: string
  buttonClaimedIconUrl: string
  gcIconUrl: string
  scIconUrl: string
  freeSpinsIconUrl: string
  purchaseIconUrl: string
}

export interface ChainOfferThemeFormData {
  id: number | null
  name: string
  positionsJson: string
  baseUrl: string

  backgroundImageUrl: string
  headerActiveImageUrl: string
  headerSuccessImageUrl: string
  headerFailImageUrl: string

  offers: ChainOfferThemeOfferFormData[]
}

export interface ChainOfferThemeFormProps {
  formData: ChainOfferThemeFormData
  setFormData: React.Dispatch<React.SetStateAction<ChainOfferThemeFormData>>
  onBack: () => void
  onSave: () => void
  isEdit: boolean
  translationAdapter?: TranslationAdapter | null
}

// =============================================================================
// Constants
// =============================================================================

export const THEME_TABS: TabDefinition[] = [
  { id: 'basic', label: 'Basic & JSON' },
  { id: 'global', label: 'Global Images' },
  { id: 'offers', label: 'Offers' },
]

// =============================================================================
// Empty Form Data
// =============================================================================

/**
 * Provides the get Empty Theme Form Data runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function getEmptyThemeFormData(): ChainOfferThemeFormData {
  return {
    id: null,
    name: '',
    positionsJson: '',
    baseUrl: '',
    backgroundImageUrl: '',
    headerActiveImageUrl: '',
    headerSuccessImageUrl: '',
    headerFailImageUrl: '',
    offers: [],
  }
}

function offerToFormData(offer: ChainOfferThemeOffer): ChainOfferThemeOfferFormData {
  return {
    offerKey: offer.offerKey,
    lockedImageUrl: offer.lockedImageUrl,
    unlockedImageUrl: offer.unlockedImageUrl,
    claimedImageUrl: offer.claimedImageUrl,
    foregroundLockedImageUrl: offer.foregroundLockedImageUrl,
    foregroundUnlockedImageUrl: offer.foregroundUnlockedImageUrl,
    foregroundClaimedImageUrl: offer.foregroundClaimedImageUrl,
    buttonDefaultIconUrl: offer.buttonDefaultIconUrl,
    buttonHoverIconUrl: offer.buttonHoverIconUrl,
    buttonActiveIconUrl: offer.buttonActiveIconUrl,
    buttonDisabledIconUrl: offer.buttonDisabledIconUrl,
    buttonClaimedIconUrl: offer.buttonClaimedIconUrl,
    gcIconUrl: offer.gcIconUrl,
    scIconUrl: offer.scIconUrl,
    freeSpinsIconUrl: offer.freeSpinsIconUrl,
    purchaseIconUrl: offer.purchaseIconUrl,
  }
}

/**
 * Provides the theme To Form Data runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function themeToFormData(theme: ChainOfferFigmaTheme): ChainOfferThemeFormData {
  return {
    id: theme.id,
    name: theme.name,
    positionsJson: theme.positionsJson,
    baseUrl: theme.themeAssetsBaseUrl ?? '',
    backgroundImageUrl: theme.backgroundImageUrl,
    headerActiveImageUrl: theme.headerActiveImageUrl,
    headerSuccessImageUrl: theme.headerSuccessImageUrl,
    headerFailImageUrl: theme.headerFailImageUrl,
    offers: theme.offers.map(offerToFormData),
  }
}

// =============================================================================
// Auto-Fill Logic
// =============================================================================

export const OFFER_COUNT_MIN = 1
export const OFFER_COUNT_MAX = 32
export const OFFER_COUNT_DEFAULT = 3

function normalizeAssetBase(baseUrl: string): string {
  if (!baseUrl) return ''
  return baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`
}

function assetUrl(base: string, path: string): string {
  return base ? `${base}${path}` : ''
}

function generateGlobalAssetUpdates(base: string): Partial<ChainOfferThemeFormData> {
  if (!base) return {}

  return {
    backgroundImageUrl: assetUrl(base, 'background.webp'),
    headerActiveImageUrl: assetUrl(base, 'header_active.webp'),
    headerSuccessImageUrl: assetUrl(base, 'header_success.webp'),
    headerFailImageUrl: assetUrl(base, 'header_fail.webp'),
  }
}

function generateOfferAssets(base: string, offerNumber: number): ChainOfferThemeOfferFormData {
  const offerKey = `offer${String(offerNumber)}`

  return {
    offerKey,
    lockedImageUrl: assetUrl(base, `offer_${offerKey}_locked.webp`),
    unlockedImageUrl: assetUrl(base, `offer_${offerKey}_unlocked.webp`),
    claimedImageUrl: assetUrl(base, `offer_${offerKey}_claimed.webp`),
    foregroundLockedImageUrl: assetUrl(base, `offer_${offerKey}_foreground_locked.webp`),
    foregroundUnlockedImageUrl: assetUrl(base, `offer_${offerKey}_foreground_unlocked.webp`),
    foregroundClaimedImageUrl: assetUrl(base, `offer_${offerKey}_foreground_claimed.webp`),
    buttonDefaultIconUrl: assetUrl(base, `button_${offerKey}_default_icon.webp`),
    buttonHoverIconUrl: assetUrl(base, `button_${offerKey}_hover_icon.webp`),
    buttonActiveIconUrl: assetUrl(base, `button_${offerKey}_active_icon.webp`),
    buttonDisabledIconUrl: assetUrl(base, `button_${offerKey}_disabled_icon.webp`),
    buttonClaimedIconUrl: assetUrl(base, `button_${offerKey}_claimed_icon.webp`),
    gcIconUrl: assetUrl(base, `reward_${offerKey}_gc_icon.webp`),
    scIconUrl: assetUrl(base, `reward_${offerKey}_sc_icon.webp`),
    freeSpinsIconUrl: assetUrl(base, `reward_${offerKey}_freespins_icon.webp`),
    purchaseIconUrl: assetUrl(base, `reward_${offerKey}_purchase_icon.webp`),
  }
}

/**
 * Generate N offers with all image URLs filled from a base URL.
 * Offer keys are `offer1`, `offer2`, etc.
 */
export function generateOffers(baseUrl: string, offerCount: number): Partial<ChainOfferThemeFormData> {
  const count = Math.max(OFFER_COUNT_MIN, Math.min(OFFER_COUNT_MAX, offerCount))
  const base = normalizeAssetBase(baseUrl)
  const offers = Array.from({ length: count }, (_, i) => generateOfferAssets(base, i + 1))

  return { ...generateGlobalAssetUpdates(base), offers }
}

// =============================================================================
// Add / Delete Offers
// =============================================================================

/**
 * Provides the create Empty Offer runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function createEmptyOffer(existingOffers: ChainOfferThemeOfferFormData[]): ChainOfferThemeOfferFormData {
  const existingNumbers = existingOffers.map((o) => {
    const match = o.offerKey.match(/^offer(\d+)$/)
    return match ? Number(match[1]) : 0
  })
  const nextNumber = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1

  return {
    offerKey: `offer${String(nextNumber)}`,
    lockedImageUrl: '',
    unlockedImageUrl: '',
    claimedImageUrl: '',
    foregroundLockedImageUrl: '',
    foregroundUnlockedImageUrl: '',
    foregroundClaimedImageUrl: '',
    buttonDefaultIconUrl: '',
    buttonHoverIconUrl: '',
    buttonActiveIconUrl: '',
    buttonDisabledIconUrl: '',
    buttonClaimedIconUrl: '',
    gcIconUrl: '',
    scIconUrl: '',
    freeSpinsIconUrl: '',
    purchaseIconUrl: '',
  }
}

// =============================================================================
// Validation
// =============================================================================

/**
 * Provides the is Valid Url runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function isValidUrl(str: string | null | undefined): boolean {
  if (!str || !str.trim()) return false
  try {
    new URL(str)
    return true
  } catch {
    return /^\//.test(str)
  }
}

/**
 * Provides the is Valid Json runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function isValidJson(str: string): boolean {
  if (!str.trim()) return true
  try {
    JSON.parse(str)
    return true
  } catch {
    return false
  }
}
