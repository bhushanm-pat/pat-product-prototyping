/**
 * Free Reward View — shared helpers
 *
 * Normalizers and presenters that every variant can use. Variants decide layout
 * and animation; shared helpers decide "what the prize shows as."
 */

import type { Prize, PrizeFeatureKey } from '@/app/types/random-reward'
import { DEFAULT_PRIZE_ICONS } from '@/app/types/random-reward'
import { FREE_REWARD_FEATURE_KEYS } from '@/app/config/freeRewardView'
import { formatAvatarRewardLabel } from '@/app/rewards/avatarRewards'
import { formatCompact } from '@/app/utils/formatUtils'
import { formatCardPackLabel } from '@/shared/gamification/cardCollections'

/**
 * Presentation model for a single prize row, derived from a `Prize`.
 * Variants render whatever they like from these fields.
 */
export interface PrizePresentation {
  /** Underlying feature key (for theming decisions in variants). */
  key: PrizeFeatureKey | 'unknown'
  /** Human-readable short label (e.g. "Gold Coins"). */
  label: string
  /** Formatted value (e.g. "1.5M", "25", "10 Spins"). Empty string for unknown. */
  value: string
  /** Icon URL from the default icon map, or undefined for unknown keys. */
  iconUrl?: string
  /** Whether this prize is the primary/headline prize (GC/SC). */
  isPrimary: boolean
}

/**
 * Keep only the prize feature keys this view is designed for.
 * Strips NO_WIN and PURCHASE_OFFER. Unknown keys are kept so fallback rendering applies.
 */
export function filterToFreePrizes(prizes: Prize[]): Prize[] {
  return prizes.filter((p) => p.featureKey !== 'no_win' && p.featureKey !== 'purchase_offer')
}

/**
 * Map a `Prize` to its display-ready shape. Returns `null` for types we explicitly
 * want to drop (purchase_offer, no_win) — callers should run `filterToFreePrizes` first.
 */
export function toPresentation(prize: Prize): PrizePresentation {
  const icon = DEFAULT_PRIZE_ICONS[prize.featureKey]?.src
  switch (prize.featureKey) {
    case 'gc':
      return {
        key: 'gc',
        label: 'Gold Coins',
        value: formatCompact(prize.data?.gcAmount ?? 0),
        iconUrl: icon,
        isPrimary: true,
      }
    case 'sc':
      return {
        key: 'sc',
        label: 'Free SC',
        value: formatCompact(prize.data?.scAmount ?? 0),
        iconUrl: icon,
        isPrimary: true,
      }
    case 'free_spin': {
      const count = prize.data?.freeSpinsPrizeInfo?.count ?? 0
      return {
        key: 'free_spin',
        label: 'Free Spins',
        value: String(count),
        iconUrl: icon,
        isPrimary: false,
      }
    }
    case 'xp_variant':
      return {
        key: 'xp_variant',
        label: prize.data?.variantName ?? 'XP',
        value: formatCompact(prize.data?.xpAmount ?? 0),
        iconUrl: prize.data?.iconUrlLg ?? icon,
        isPrimary: false,
      }
    case 'collectible_pack':
      return {
        key: 'collectible_pack',
        label: formatCardPackLabel(prize.data?.collectiblePackType),
        value: '1',
        iconUrl: icon,
        isPrimary: false,
      }
    case 'avatar':
      return {
        key: 'avatar',
        label: formatAvatarRewardLabel(prize.data?.avatarId),
        value: '1',
        iconUrl: icon,
        isPrimary: false,
      }
    case 'random_reward':
      return {
        key: 'random_reward',
        label: 'Mystery Reward',
        value: '1',
        iconUrl: icon,
        isPrimary: false,
      }
    default:
      return {
        key: 'unknown',
        label: prize.featureKey,
        value: '',
        iconUrl: undefined,
        isPrimary: false,
      }
  }
}

/**
 * Convenience: filter + map in one pass, preserving order.
 */
export function toPresentations(prizes: Prize[]): PrizePresentation[] {
  return filterToFreePrizes(prizes).map(toPresentation)
}

/**
 * Type guard — is this one of the free-reward feature keys we handle first-class?
 */
export function isFreeRewardKey(key: PrizeFeatureKey): boolean {
  return (FREE_REWARD_FEATURE_KEYS as readonly PrizeFeatureKey[]).includes(key)
}
