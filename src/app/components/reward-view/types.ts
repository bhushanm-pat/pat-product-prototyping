/**
 * Free Reward View — shared types
 *
 * Common contract for the "free stuff" result view feature slot and its variants.
 * Scope: only the result-view portion of a won prize (GC, SC, free spins, XP, card packs).
 * No wheel animation, no ZIP-themed assets — purely token-styled.
 */

import type { Prize } from '@/app/types/random-reward'

/**
 * Compatibility re-export for component consumers. Non-UI code should import
 * this contract from `@/app/config/freeRewardView`.
 */
export { FREE_REWARD_FEATURE_KEYS } from '@/app/config/freeRewardView'

/** Compatibility re-export for component consumers. */
export type { FreeRewardFeatureKey } from '@/app/config/freeRewardView'

/**
 * Variant-facing props. Every variant under `variants/free-reward-view/` accepts
 * exactly this contract so the preview harness can swap them without glue code.
 */
export interface FreeRewardViewProps {
  /** Won prizes — 1..N entries. Unknown featureKeys render via fallback. */
  prizes: Prize[]
  /** Headline text above the prize list. */
  title?: string
  /** Primary action button label. */
  buttonText?: string
  /** Collect/close callback. */
  onCollect?: () => void
}
