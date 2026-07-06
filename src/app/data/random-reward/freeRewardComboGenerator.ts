/**
 * Free Reward Combo Generator
 *
 * Produces a "won combo" — an array of 1..N `Prize` entries drawn from the
 * allowed free-prize pool (GC, SC, Free Spins, XP, Card Pack). Powers the
 * preview harness's "Randomize" button. Unlike `generateRandomPrizes` (which
 * generates N wheel segments each with ONE prize), this packs several prizes
 * into a single award so variants can exercise multi-prize layouts.
 */

import type { Prize, PrizeFeatureKey } from '@/app/types/random-reward'
import { FREE_REWARD_FEATURE_KEYS, type FreeRewardFeatureKey } from '@/app/config/freeRewardView'
import { getRewardAvatarIds } from '@/shared/gamification/avatarCatalog'
import { getRewardCardPackTypes } from '@/shared/gamification/cardCollections'

type RngFunction = () => number

/** Selectable prize pools, keyed by feature. */
const POOLS: Record<FreeRewardFeatureKey, (rng: RngFunction) => Prize> = {
  gc: (rng) => ({
    code: 'gc',
    featureKey: 'gc',
    data: { gcAmount: pick([1_000, 5_000, 25_000, 100_000, 1_000_000], rng) },
  }),
  sc: (rng) => ({
    code: 'sc',
    featureKey: 'sc',
    data: { scAmount: pick([1, 5, 10, 25, 50], rng) },
  }),
  free_spin: (rng) => ({
    code: 'free_spin',
    featureKey: 'free_spin',
    data: {
      freeSpinsPrizeInfo: {
        bonusCode: 'bonus',
        productCode: 'slots',
        count: pick([5, 10, 25, 50, 100], rng),
      },
    },
  }),
  xp_variant: (rng) => ({
    code: 'xp_variant',
    featureKey: 'xp_variant',
    data: { xpAmount: pick([100, 250, 500, 1_000, 2_500], rng), variantName: 'Stars' },
  }),
  collectible_pack: (rng) => ({
    code: 'collectible_pack',
    featureKey: 'collectible_pack',
    data: { collectiblePackType: pick(getRewardCardPackTypes(), rng) },
  }),
  avatar: (rng) => ({
    code: 'avatar',
    featureKey: 'avatar',
    data: { avatarId: pick(getRewardAvatarIds(), rng) },
  }),
  random_reward: () => ({
    code: 'random_reward',
    featureKey: 'random_reward',
  }),
}

/**
 * Options for combo generation.
 */
export interface ComboOptions {
  /** Which feature keys are eligible. Defaults to all free-reward keys. */
  allowedTypes?: readonly PrizeFeatureKey[]
  /** Exact number of prizes (overrides random count). Clamped to allowed-type count. */
  count?: number
  /** Deterministic RNG for tests and simulator replay. Defaults to Math.random. */
  rng?: RngFunction
}

/**
 * Generate a random free-prize combo (1..N unique types).
 * @param options - Filters & count.
 * @returns Array of `Prize` entries, each a distinct feature key.
 */
export function generateRandomFreeCombo(options: ComboOptions = {}): Prize[] {
  const rng = options.rng ?? Math.random
  const allowedSet = new Set<PrizeFeatureKey>(options.allowedTypes ?? FREE_REWARD_FEATURE_KEYS)
  const available: FreeRewardFeatureKey[] = FREE_REWARD_FEATURE_KEYS.filter((k) => allowedSet.has(k))
  if (available.length === 0) return []

  const desired = options.count ?? randInt(1, available.length, rng)
  const count = Math.max(1, Math.min(desired, available.length))

  const shuffled = shuffle(available, rng)
  const chosen = shuffled.slice(0, count)

  return chosen.map((key) => POOLS[key](rng))
}

/** Pick a random element. */
function pick<T>(values: readonly T[], rng: RngFunction): T {
  const idx = Math.floor(rng() * values.length)
  // Safe because we validate values.length > 0 at call sites below.
  const result = values[idx]
  if (result === undefined) throw new Error('pick() received an empty array')
  return result
}

/** Inclusive integer range. */
function randInt(min: number, max: number, rng: RngFunction): number {
  return Math.floor(rng() * (max - min + 1)) + min
}

/** Fisher–Yates shuffle (returns a new array). */
function shuffle<T>(input: readonly T[], rng: RngFunction): T[] {
  const out = [...input]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    // Swap without using non-null assertions
    const tmp = out[i] as T
    out[i] = out[j] as T
    out[j] = tmp
  }
  return out
}
