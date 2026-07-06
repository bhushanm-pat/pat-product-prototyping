/**
 * Random Reward Translation Mock Data
 *
 * Flatten random reward template into translatable entries.
 * Field source: docs/prd/monetisation/localization/tables/random_reward_random_reward_template.md
 */

import type { RandomRewardTemplate } from '@/backoffice/data/random-rewards/randomRewardTypes'
import { createTranslationAccessors, type TranslationEntry } from '@/backoffice/data/loyalty/translationShared'

// ============================================================================
// Translatable Field Definitions
// ============================================================================

const TEXT_FIELDS: Array<{ field: keyof RandomRewardTemplate; label: string }> = [
  { field: 'displayName', label: 'Display Name' },
  { field: 'displayNameShort', label: 'Display Name (Short)' },
  { field: 'displayTagline', label: 'Tagline' },
]

const URL_FIELDS: Array<{ field: keyof RandomRewardTemplate; label: string }> = [
  { field: 'iconSmallClosed', label: 'Icon Small (Closed)' },
  { field: 'iconLargeClosed', label: 'Icon Large (Closed)' },
  { field: 'iconSmallOpen', label: 'Icon Small (Open)' },
  { field: 'iconLargeOpen', label: 'Icon Large (Open)' },
  { field: 'shopIconSmall', label: 'Shop Icon (Small)' },
  { field: 'shopIconLarge', label: 'Shop Icon (Large)' },
  { field: 'rewardDrawerIconSmall', label: 'Reward Drawer Icon (Small)' },
  { field: 'rewardDrawerIconLarge', label: 'Reward Drawer Icon (Large)' },
  { field: 'termsUrl', label: 'Terms URL' },
]

// ============================================================================
// Flatten
// ============================================================================

/**
 * Provides the flatten Random Reward For Translation runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function flattenRandomRewardForTranslation(template: RandomRewardTemplate): TranslationEntry[] {
  const entries: TranslationEntry[] = []

  for (const { field, label } of TEXT_FIELDS) {
    const value = template[field]
    entries.push({
      key: `template.${field}`,
      label,
      sourceValue: typeof value === 'string' ? value : '',
      isUrl: false,
    })
  }

  for (const { field, label } of URL_FIELDS) {
    const value = template[field]
    entries.push({
      key: `template.${field}`,
      label,
      sourceValue: typeof value === 'string' ? value : '',
      isUrl: true,
    })
  }

  return entries
}

// ============================================================================
// Translation Storage
// ============================================================================

const translations = createTranslationAccessors<number>()

export const getTranslation = translations.getTranslation
export const getTranslationState = translations.getTranslationState
export const saveTranslation = translations.saveTranslation

// ============================================================================
// Pre-populated Demo Translations (template ID 1)
// ============================================================================

saveTranslation(1, 'de', {
  'template.displayName': 'Tägliches Glücksrad',
  'template.displayNameShort': 'Glücksrad',
  'template.displayTagline': 'Dreh und gewinn!',
})

saveTranslation(1, 'fr', {
  'template.displayName': 'Roue de la Fortune',
  'template.displayNameShort': 'Roue',
  'template.displayTagline': 'Tournez et gagnez !',
})

saveTranslation(1, 'fi', {
  'template.displayName': 'Päivittäinen Onnenpyörä',
  'template.displayNameShort': 'Onnenpyörä',
  'template.displayTagline': 'Pyöritä ja voita!',
})

saveTranslation(1, 'tlh', {
  'template.displayName': "Hoch jaj Do' QujmeH mIw",
  'template.displayNameShort': "Do' Quj",
  'template.displayTagline': "yIQuj 'ej yIQap!",
})
