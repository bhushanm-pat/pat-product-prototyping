/**
 * Loyalty System Translation Mock Data
 *
 * Flatten loyalty system + levels + progress encouragements into translatable entries.
 * Field source: docs/prd/monetisation/localization/tables/loyalty_loyalty_system.md
 *               docs/prd/monetisation/localization/tables/loyalty_loyalty_system_level.md
 *               docs/prd/monetisation/localization/tables/loyalty_loyalty_system_progress_encouragement.md
 */

import type { LoyaltySystemDetail } from '@/backoffice/data/loyalty/loyaltyTypes'
import { createTranslationAccessors, type TranslationEntry } from '@/backoffice/data/loyalty/translationShared'

// ============================================================================
// Flatten
// ============================================================================

function getSystemTranslationEntries(detail: LoyaltySystemDetail): TranslationEntry[] {
  return [
    {
      key: 'system.description',
      label: 'System — Description',
      sourceValue: detail.description ?? '',
      isUrl: false,
    },
    {
      key: 'system.detailsUrl',
      label: 'System — Details URL',
      sourceValue: detail.detailsUrl ?? '',
      isUrl: true,
    },
    {
      key: 'system.iconUrlSm',
      label: 'System — Icon (Small)',
      sourceValue: detail.iconUrlSm ?? '',
      isUrl: true,
    },
    {
      key: 'system.iconUrlLg',
      label: 'System — Icon (Large)',
      sourceValue: detail.iconUrlLg ?? '',
      isUrl: true,
    },
    {
      key: 'system.levelUpToastIconUrl',
      label: 'System — Level Up Toast Icon',
      sourceValue: detail.levelUpToastIconUrl ?? '',
      isUrl: true,
    },
  ]
}

function getEncouragementTranslationEntries(detail: LoyaltySystemDetail): TranslationEntry[] {
  return (detail.progressEncouragements ?? []).map((enc) => ({
    key: `encouragement[${enc.code}].message`,
    label: `Encouragement ${enc.code} (${String(Math.round(enc.progressThreshold * 100))}%) — Message`,
    sourceValue: enc.message,
    isUrl: false,
  }))
}

function getLevelTranslationEntries(detail: LoyaltySystemDetail): TranslationEntry[] {
  return detail.levels.flatMap((level, idx) => {
    const prefix = `level[${level.id}]`
    const levelLabel = `Level ${String(idx + 1)} (${level.internalName})`

    return [
      {
        key: `${prefix}.displayName`,
        label: `${levelLabel} — Display Name`,
        sourceValue: level.displayName ?? '',
        isUrl: false,
      },
      {
        key: `${prefix}.displayNameShort`,
        label: `${levelLabel} — Display Name (Short)`,
        sourceValue: level.displayNameShort ?? '',
        isUrl: false,
      },
      {
        key: `${prefix}.levelUpTitle`,
        label: `${levelLabel} — Level Up Title`,
        sourceValue: level.levelUpTitle ?? '',
        isUrl: false,
      },
      {
        key: `${prefix}.iconUrlSm`,
        label: `${levelLabel} — Icon (Small)`,
        sourceValue: level.iconUrlSm ?? '',
        isUrl: true,
      },
      {
        key: `${prefix}.iconUrlLg`,
        label: `${levelLabel} — Icon (Large)`,
        sourceValue: level.iconUrlLg ?? '',
        isUrl: true,
      },
      {
        key: `${prefix}.levelUpIconUrl`,
        label: `${levelLabel} — Level Up Icon`,
        sourceValue: level.levelUpIconUrl ?? '',
        isUrl: true,
      },
      {
        key: `${prefix}.secondaryIconUrl`,
        label: `${levelLabel} — Secondary Icon`,
        sourceValue: level.secondaryIconUrl ?? '',
        isUrl: true,
      },
    ]
  })
}

/**
 * Provides the flatten Loyalty System For Translation runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function flattenLoyaltySystemForTranslation(detail: LoyaltySystemDetail): TranslationEntry[] {
  return [
    ...getSystemTranslationEntries(detail),
    ...getEncouragementTranslationEntries(detail),
    ...getLevelTranslationEntries(detail),
  ]
}

// ============================================================================
// Translation Storage
// ============================================================================

const translations = createTranslationAccessors<string>()

export const getTranslation = translations.getTranslation
export const getTranslationState = translations.getTranslationState
export const saveTranslation = translations.saveTranslation

// ============================================================================
// Pre-populated Demo Translations (Main Loyalty Program — code sys-001-...)
// ============================================================================

const SYS1_CODE = 'sys-001-aaaa-bbbb-cccc-ddddeeee'

saveTranslation(SYS1_CODE, 'de', {
  'system.description': 'Das primäre Treueprogramm für alle Spieler',
  'encouragement[enc-1].message': 'Halbzeit geschafft!',
  'encouragement[enc-2].message': 'Fast auf dem nächsten Level!',
})

saveTranslation(SYS1_CODE, 'fr', {
  'system.description': 'Le programme de fidélité principal pour tous les joueurs',
  'encouragement[enc-1].message': 'À mi-chemin !',
  'encouragement[enc-2].message': 'Presque au niveau suivant !',
})

saveTranslation(SYS1_CODE, 'fi', {
  'system.description': 'Ensisijainen kanta-asiakasohjelma kaikille pelaajille',
  'encouragement[enc-1].message': 'Puolivälissä!',
  'encouragement[enc-2].message': 'Melkein seuraavalla tasolla!',
})

saveTranslation(SYS1_CODE, 'tlh', {
  'system.description': "Hoch nuvpu' patlh pat",
  'encouragement[enc-1].message': "bID Data'!",
  'encouragement[enc-2].message': 'veb patlh not!',
})
