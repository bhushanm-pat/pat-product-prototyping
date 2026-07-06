/**
 * Random Reward Figma Theme Translation Mock Data
 *
 * Flatten figma theme image URLs into translatable entries.
 * Field source: docs/prd/monetisation/localization/tables/random_reward_random_reward_figma_theme.md
 */

import type { MiniGameThemeDetail } from '@/backoffice/data/types'
import { createTranslationAccessors, type TranslationEntry } from '@/backoffice/data/loyalty/translationShared'

// ============================================================================
// Translatable Field Definitions (all URL/image fields)
// ============================================================================

const IMAGE_FIELDS: Array<{ field: keyof MiniGameThemeDetail; label: string }> = [
  { field: 'figmaWheelBackgroundImage', label: 'Background Image' },
  { field: 'figmaWheelWheelBgImage', label: 'Wheel Background' },
  { field: 'figmaWheelWheelTop1Image', label: 'Wheel Top Layer 1' },
  { field: 'figmaWheelWheelTop2Image', label: 'Wheel Top Layer 2' },
  { field: 'figmaWheelPointerImage', label: 'Pointer Image' },
  { field: 'figmaWheelHeaderActiveImage', label: 'Header (Active)' },
  { field: 'figmaWheelHeaderSuccessImage', label: 'Header (Success)' },
  { field: 'figmaWheelHeaderFailImage', label: 'Header (Fail)' },
  { field: 'figmaWheelButtonSpinDefaultImage', label: 'Spin Button (Default)' },
  { field: 'figmaWheelButtonSpinSpinningImage', label: 'Spin Button (Spinning)' },
  { field: 'figmaWheelPurchaseIconImage', label: 'Purchase Icon' },
  { field: 'figmaWheelGcIconImage', label: 'GC Icon' },
  { field: 'figmaWheelScIconImage', label: 'SC Icon' },
]

// ============================================================================
// Flatten
// ============================================================================

/**
 * Provides the flatten RRTheme For Translation runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function flattenRRThemeForTranslation(theme: MiniGameThemeDetail): TranslationEntry[] {
  const entries: TranslationEntry[] = []

  for (const { field, label } of IMAGE_FIELDS) {
    const value = theme[field]
    entries.push({
      key: `theme.${field}`,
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
