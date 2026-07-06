/**
 * Loyalty XP Variant Translation Mock Data
 *
 * Flatten loyalty variant into translatable entries.
 * Field source: docs/prd/monetisation/localization/tables/loyalty_variant.md
 */

import type { LoyaltyXpVariant } from '@/backoffice/data/loyalty/loyaltyTypes'
import { createTranslationAccessors, type TranslationEntry } from '@/backoffice/data/loyalty/translationShared'

// ============================================================================
// Flatten
// ============================================================================

/**
 * Provides the flatten Loyalty Variant For Translation runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function flattenLoyaltyVariantForTranslation(variant: LoyaltyXpVariant): TranslationEntry[] {
  return [
    { key: 'variant.displayName', label: 'Display Name', sourceValue: variant.displayName, isUrl: false },
    { key: 'variant.abbreviation', label: 'Abbreviation', sourceValue: variant.abbreviation, isUrl: false },
    { key: 'variant.iconUrlSm', label: 'Icon (Small)', sourceValue: variant.iconUrlSm ?? '', isUrl: true },
    { key: 'variant.iconUrlLg', label: 'Icon (Large)', sourceValue: variant.iconUrlLg ?? '', isUrl: true },
  ]
}

// ============================================================================
// Translation Storage
// ============================================================================

const translations = createTranslationAccessors<number>()

export const getTranslation = translations.getTranslation
export const getTranslationState = translations.getTranslationState
export const saveTranslation = translations.saveTranslation

// ============================================================================
// Pre-populated Demo Translations (Standard XP — variant ID 1)
// ============================================================================

saveTranslation(1, 'de', {
  'variant.displayName': 'Standard-EP',
  'variant.abbreviation': 'EP',
})

saveTranslation(1, 'fr', {
  'variant.displayName': 'XP Standard',
  'variant.abbreviation': 'XP',
})

saveTranslation(1, 'fi', {
  'variant.displayName': 'Perus-KP',
  'variant.abbreviation': 'KP',
})

saveTranslation(1, 'tlh', {
  'variant.displayName': 'motlh HoS',
  'variant.abbreviation': 'HS',
})
