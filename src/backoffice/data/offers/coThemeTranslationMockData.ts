/**
 * Chain Offer Figma Theme Translation Mock Data
 *
 * Flatten theme global images + per-offer images into translatable entries.
 * Includes autofill logic: given a base URL, generate all image URLs using
 * the same fixed naming conventions as the theme editor (chainOfferThemeFormHelpers.ts).
 */

import type { ChainOfferFigmaTheme } from '@/backoffice/data/offers/chainOfferThemeTypes'
import { createTranslationAccessors, type TranslationEntry } from '@/backoffice/data/loyalty/translationShared'

// ============================================================================
// Flatten
// ============================================================================

/**
 * Provides the flatten Co Theme For Translation runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function flattenCoThemeForTranslation(theme: ChainOfferFigmaTheme): TranslationEntry[] {
  const entries: TranslationEntry[] = []

  // Global images
  const globalFields: Array<{ field: keyof ChainOfferFigmaTheme; label: string }> = [
    { field: 'backgroundImageUrl', label: 'Background' },
    { field: 'headerActiveImageUrl', label: 'Header (Active)' },
    { field: 'headerSuccessImageUrl', label: 'Header (Success)' },
    { field: 'headerFailImageUrl', label: 'Header (Fail)' },
  ]

  for (const { field, label } of globalFields) {
    const value = theme[field]
    entries.push({
      key: `theme.${field}`,
      label: `Theme — ${label}`,
      sourceValue: typeof value === 'string' ? value : '',
      isUrl: true,
    })
  }

  // Per-offer images
  for (const offer of theme.offers) {
    const prefix = `offer[${offer.offerKey}]`
    const offerLabel = `Offer ${offer.offerKey}`

    const offerFields: Array<{ field: string; label: string; value: string }> = [
      { field: 'lockedImageUrl', label: 'Locked', value: offer.lockedImageUrl },
      { field: 'unlockedImageUrl', label: 'Unlocked', value: offer.unlockedImageUrl },
      { field: 'claimedImageUrl', label: 'Claimed', value: offer.claimedImageUrl },
      { field: 'foregroundLockedImageUrl', label: 'Foreground Locked', value: offer.foregroundLockedImageUrl },
      { field: 'foregroundUnlockedImageUrl', label: 'Foreground Unlocked', value: offer.foregroundUnlockedImageUrl },
      { field: 'foregroundClaimedImageUrl', label: 'Foreground Claimed', value: offer.foregroundClaimedImageUrl },
      { field: 'buttonDefaultIconUrl', label: 'Button Default', value: offer.buttonDefaultIconUrl },
      { field: 'buttonHoverIconUrl', label: 'Button Hover', value: offer.buttonHoverIconUrl },
      { field: 'buttonActiveIconUrl', label: 'Button Active', value: offer.buttonActiveIconUrl },
      { field: 'buttonDisabledIconUrl', label: 'Button Disabled', value: offer.buttonDisabledIconUrl },
      { field: 'buttonClaimedIconUrl', label: 'Button Claimed', value: offer.buttonClaimedIconUrl },
      { field: 'gcIconUrl', label: 'GC Icon', value: offer.gcIconUrl },
      { field: 'scIconUrl', label: 'SC Icon', value: offer.scIconUrl },
      { field: 'freeSpinsIconUrl', label: 'Free Spins Icon', value: offer.freeSpinsIconUrl },
      { field: 'purchaseIconUrl', label: 'Purchase Icon', value: offer.purchaseIconUrl },
    ]

    for (const { field, label, value } of offerFields) {
      entries.push({
        key: `${prefix}.${field}`,
        label: `${offerLabel} — ${label}`,
        sourceValue: value,
        isUrl: true,
      })
    }
  }

  return entries
}

// ============================================================================
// Auto-fill from base URL
// ============================================================================

/**
 * Generate translation values for all URL fields from a base URL.
 * Uses the same naming conventions as generateOffers() in chainOfferThemeFormHelpers.ts.
 */
export function autoFillCoThemeFromBaseUrl(theme: ChainOfferFigmaTheme, baseUrl: string): Record<string, string> {
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`
  const result: Record<string, string> = {}

  // Global images
  result['theme.backgroundImageUrl'] = `${base}background.webp`
  result['theme.headerActiveImageUrl'] = `${base}header_active.webp`
  result['theme.headerSuccessImageUrl'] = `${base}header_success.webp`
  result['theme.headerFailImageUrl'] = `${base}header_fail.webp`

  // Per-offer images
  for (const offer of theme.offers) {
    const k = offer.offerKey
    const prefix = `offer[${k}]`

    result[`${prefix}.lockedImageUrl`] = `${base}offer_${k}_locked.webp`
    result[`${prefix}.unlockedImageUrl`] = `${base}offer_${k}_unlocked.webp`
    result[`${prefix}.claimedImageUrl`] = `${base}offer_${k}_claimed.webp`
    result[`${prefix}.foregroundLockedImageUrl`] = `${base}offer_${k}_foreground_locked.webp`
    result[`${prefix}.foregroundUnlockedImageUrl`] = `${base}offer_${k}_foreground_unlocked.webp`
    result[`${prefix}.foregroundClaimedImageUrl`] = `${base}offer_${k}_foreground_claimed.webp`
    result[`${prefix}.buttonDefaultIconUrl`] = `${base}button_${k}_default_icon.webp`
    result[`${prefix}.buttonHoverIconUrl`] = `${base}button_${k}_hover_icon.webp`
    result[`${prefix}.buttonActiveIconUrl`] = `${base}button_${k}_active_icon.webp`
    result[`${prefix}.buttonDisabledIconUrl`] = `${base}button_${k}_disabled_icon.webp`
    result[`${prefix}.buttonClaimedIconUrl`] = `${base}button_${k}_claimed_icon.webp`
    result[`${prefix}.gcIconUrl`] = `${base}reward_${k}_gc_icon.webp`
    result[`${prefix}.scIconUrl`] = `${base}reward_${k}_sc_icon.webp`
    result[`${prefix}.freeSpinsIconUrl`] = `${base}reward_${k}_freespins_icon.webp`
    result[`${prefix}.purchaseIconUrl`] = `${base}reward_${k}_purchase_icon.webp`
  }

  return result
}

// ============================================================================
// Translation Storage
// ============================================================================

const translations = createTranslationAccessors<number>()

export const getTranslation = translations.getTranslation
export const getTranslationState = translations.getTranslationState
export const saveTranslation = translations.saveTranslation
