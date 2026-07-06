// RewardPicker configuration — per-feature policy knobs.
// Each feature that embeds the picker passes its own `RewardPickerConfig` so
// (a) the correct toggles are shown, (b) numeric bounds match the feature's
// prod admin-API constraints.

import type { GamePickerBridge } from '@/backoffice/retool/shared/pickers/game-picker'
import type { OfferPickerBridge } from '@/backoffice/retool/shared/pickers/purchase-offer-picker'
import type { RandomRewardPickerBridge } from '@/backoffice/retool/shared/pickers/random-reward-picker'
import type { XpVariantPickerBridge } from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import type { RewardType } from './types'

/** Catalog bridges the picker's selects pull from (all on-demand). */
export interface RewardCatalogs {
  /** Shared purchase-offer-picker bridge — drives the purchase_offer reward
   *  form's server-paginated modal. */
  offerPicker: OfferPickerBridge
  /** Shared xp-variant-picker bridge — drives the xp_variant reward form's
   *  server-paginated modal. Replaces the former CatalogSelect dropdown:
   *  prod carries thousands of variants and the dropdown was unusable. */
  xpVariantPicker: XpVariantPickerBridge
  /** Shared random-reward-picker bridge — drives the random_reward reward
   *  form's server-paginated modal. Replaces the former native-dropdown
   *  catalog: prod carries thousands of templates and the dropdown froze
   *  the page. */
  randomRewardPicker: RandomRewardPickerBridge
  /** Shared game-picker bridge — drives the free-spin game + fallback game fields. */
  gamePicker: GamePickerBridge
}

/** Runtime config for the picker — validation bounds + type visibility. */
export interface RewardPickerConfig {
  visibleTypes: readonly RewardType[]
  maxRandomRewards: number
  /** When true the embedded random-reward picker only offers templates with
   *  `active = TRUE`. Saved codes whose template has since been deactivated
   *  round-trip through the hydration query and render with a red "Not
   *  active" badge in the picker's Selected pane. */
  randomRewardActiveOnly: boolean
  gcMax: number
  scMax: number
  showScBonus: boolean
  disableFreeSpinIfBonusCode: boolean
  catalogs: RewardCatalogs
}

/** Default numeric bounds matching prod PlayFame (RewardTemplatesContainer.rsx:537-543). */
export const DEFAULT_REWARD_LIMITS = {
  maxRandomRewards: 3,
  randomRewardActiveOnly: true,
  gcMax: 10_000_000,
  scMax: 10_000,
  showScBonus: false,
  disableFreeSpinIfBonusCode: true,
} as const

/** All types the Reward Template Editor shows (superset of every feature). */
export const ALL_REWARD_TYPES: readonly RewardType[] = [
  'gc_coin',
  'sc_coin',
  'free_spin',
  'purchase_offer',
  'xp_variant',
  'random_reward',
  'cross_brand',
  'collectible_pack',
  'card',
  'avatar_frame',
  'avatar',
  'game_credit',
  'usd',
  'third_party',
  'meta_game_progress_points',
  'no_win',
]
