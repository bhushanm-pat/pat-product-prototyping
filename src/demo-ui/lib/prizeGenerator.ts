/**
 * Prize Generator
 *
 * Generates random prize configurations for the wheel.
 * Based on wheel-exporter-test project's prize table approach.
 */

import type { PrizeConfig, PrizeType } from '@/app/randomreward-simulator'
import { MIN_PRIZES, MAX_PRIZES } from '@/app/randomreward-simulator'
import { getRewardAvatarOptions } from '@/shared/gamification/avatarCatalog'
import { getRewardCardPackTypes } from '@/shared/gamification/cardCollections'
import { must } from '@/shared/utils/guards'

/** Prize pool template - all possible prizes */
interface PrizeTemplate {
  type: PrizeType
  amount?: number
  freeSpinsCount?: number
  discount?: number
  avatarId?: string
  label: string
  baseWeight: number
}

type RngFunction = () => number

export interface GenerateRandomPrizesOptions {
  /** Number of prizes to generate. Defaults to a random count between MIN_PRIZES and MAX_PRIZES. */
  count?: number
  /** Seed for deterministic generation. Ignored when rng is provided. */
  seed?: number
  /** Deterministic RNG for tests and replay. */
  rng?: RngFunction
}

/** Prize pool with various reward types */
const PRIZE_POOL: PrizeTemplate[] = [
  // High-value SC rewards
  { type: 'SC', amount: 50, label: '50 SC', baseWeight: 5 },
  { type: 'SC', amount: 25, label: '25 SC', baseWeight: 8 },
  { type: 'SC', amount: 10, label: '10 SC', baseWeight: 12 },
  { type: 'SC', amount: 5, label: '5 SC', baseWeight: 15 },

  // GC rewards
  { type: 'GC', amount: 100000, label: '100K GC', baseWeight: 3 },
  { type: 'GC', amount: 50000, label: '50K GC', baseWeight: 8 },
  { type: 'GC', amount: 25000, label: '25K GC', baseWeight: 12 },
  { type: 'GC', amount: 10000, label: '10K GC', baseWeight: 18 },
  { type: 'GC', amount: 5000, label: '5K GC', baseWeight: 22 },

  // Free Spins
  { type: 'FREE_SPINS', freeSpinsCount: 50, label: '50 Spins', baseWeight: 5 },
  { type: 'FREE_SPINS', freeSpinsCount: 25, label: '25 Spins', baseWeight: 10 },
  { type: 'FREE_SPINS', freeSpinsCount: 10, label: '10 Spins', baseWeight: 15 },

  // XP/Stars
  { type: 'XP', amount: 1000, label: '1000 Stars', baseWeight: 8 },
  { type: 'XP', amount: 500, label: '500 Stars', baseWeight: 12 },
  { type: 'XP', amount: 250, label: '250 Stars', baseWeight: 18 },

  // Purchase Offers
  { type: 'PURCHASE_OFFER', discount: 50, label: '50% Off', baseWeight: 5 },
  { type: 'PURCHASE_OFFER', discount: 25, label: '25% Off', baseWeight: 10 },

  // Card Packs
  { type: 'COLLECTIBLE_PACK', label: 'Card Pack', baseWeight: 10 },

  // Profile avatars
  { type: 'AVATAR', label: 'Avatar', baseWeight: 8 },

  // No Win
  { type: 'NO_WIN', label: 'Try Again', baseWeight: 8 },
]

/**
 * Simple seeded random number generator
 */
function createRng(seed: number): RngFunction {
  let state = seed
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff
    return state / 0x7fffffff
  }
}

/** Generate a random prize set from an options object. */
export function generateRandomPrizes(options?: GenerateRandomPrizesOptions): PrizeConfig[]
/** Generate a random prize set from legacy count and seed arguments. */
export function generateRandomPrizes(count?: number, seed?: number): PrizeConfig[]
/** Generate a random prize set from supported public call shapes. */
export function generateRandomPrizes(
  countOrOptions?: number | GenerateRandomPrizesOptions,
  seed?: number,
): PrizeConfig[] {
  const options = resolveGenerationOptions(countOrOptions, seed)
  const resolvedCount = options.count ?? randomIntInclusive(MIN_PRIZES, MAX_PRIZES, options.rng)

  // Shuffle the pool
  const pool = [...PRIZE_POOL]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(options.rng() * (i + 1))
    const temp = must(pool[i])
    pool[i] = must(pool[j])
    pool[j] = temp
  }

  // Select prizes
  const selected = pool.slice(0, resolvedCount)

  // Normalize weights so they sum to 100
  const totalWeight = selected.reduce((sum, p) => sum + p.baseWeight, 0)

  return selected.map((template) => {
    const normalizedWeight = Math.round((template.baseWeight / totalWeight) * 100)

    const prize: PrizeConfig = {
      type: template.type,
      label: template.label,
      weight: normalizedWeight,
    }

    if (template.amount !== undefined) {
      prize.amount = template.amount
    }
    if (template.freeSpinsCount !== undefined) {
      prize.freeSpinsCount = template.freeSpinsCount
    }
    if (template.discount !== undefined) {
      prize.discount = template.discount
    }
    if (template.type === 'COLLECTIBLE_PACK') {
      const packTypes = getRewardCardPackTypes()
      prize.packType = must(packTypes[randomIndex(packTypes.length, options.rng)])
    }
    if (template.type === 'AVATAR') {
      const avatarOptions = getRewardAvatarOptions()
      prize.avatarId = avatarOptions[randomIndex(avatarOptions.length, options.rng)]?.value
    }

    return prize
  })
}

function resolveGenerationOptions(
  countOrOptions?: number | GenerateRandomPrizesOptions,
  seed?: number,
): Required<Pick<GenerateRandomPrizesOptions, 'rng'>> & Pick<GenerateRandomPrizesOptions, 'count'> {
  if (typeof countOrOptions === 'object') {
    return {
      count: countOrOptions.count,
      rng: countOrOptions.rng ?? createRng(countOrOptions.seed ?? Date.now()),
    }
  }

  return {
    count: countOrOptions,
    rng: createRng(seed ?? Date.now()),
  }
}

function randomIntInclusive(min: number, max: number, rng: RngFunction): number {
  return Math.floor(rng() * (max - min + 1)) + min
}

function randomIndex(length: number, rng: RngFunction): number {
  return Math.floor(rng() * length)
}

/** Prize type display info */
export interface PrizeDisplayInfo {
  label: string
  typeLabel: string
  weight: number
  color: string
}

/** Type label mapping */
const TYPE_LABELS: Record<PrizeType, string> = {
  GC: 'Gold Coins',
  SC: 'Sweepstake Coins',
  FREE_SPINS: 'Free Spins',
  XP: 'Stars',
  PURCHASE_OFFER: 'Offer',
  COLLECTIBLE_PACK: 'Card Pack',
  AVATAR_FRAME: 'Avatar Frame',
  AVATAR: 'Avatar',
  NO_WIN: 'No Win',
}

/** Type color mapping */
const TYPE_COLORS: Record<PrizeType, string> = {
  GC: 'var(--token-prize-gc)',
  SC: 'var(--token-prize-sc)',
  FREE_SPINS: 'var(--token-prize-free-spins)',
  XP: 'var(--token-prize-xp)',
  PURCHASE_OFFER: 'var(--token-prize-offer)',
  COLLECTIBLE_PACK: 'var(--token-prize-collectible)',
  AVATAR_FRAME: 'var(--token-prize-avatar)',
  AVATAR: 'var(--token-prize-avatar)',
  NO_WIN: 'var(--token-prize-no-win)',
}

/**
 * Gets display info for a prize
 */
export function getPrizeDisplayInfo(prize: PrizeConfig): PrizeDisplayInfo {
  return {
    label: prize.label ?? 'Prize',
    typeLabel: TYPE_LABELS[prize.type],
    weight: prize.weight ?? 10,
    color: TYPE_COLORS[prize.type],
  }
}
