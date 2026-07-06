/**
 * Reward Preview Logic
 *
 * Pure functions for generating random reward assignments for the preview.
 * Ported from chain-offer-test's reward-preview.ts.
 */

import type { Offer } from '../types'

// =============================================================================
// Types
// =============================================================================

/** Assignment of a reward type and amount to a single slot. */
export interface RewardAssignment {
  /** Canonical reward type key (gc, sc, freespins, rr, xp, purchase) */
  type: string
  /** Display amount (e.g., 500 for gc, 10 for freespins count). Undefined for rr. */
  amount?: number
  /** Value per spin — only for freespins */
  valuePerSpin?: number
}

/** Per-offer reward assignments keyed by offerKey */
export type RewardAssignments = Record<string, RewardAssignment[]>

// =============================================================================
// Constants
// =============================================================================

/** Priority order for reward types when more types are available than slots. */
const REWARD_PRIORITY = ['gc', 'sc', 'freespins', 'collectiblePack', 'rr', 'xp', 'purchase'] as const

/** Preset display amounts per reward type */
const PRESET_AMOUNTS: Partial<Record<string, readonly number[]>> = {
  gc: [500, 1500, 2000, 400000],
  sc: [0.2, 1.5, 3, 120],
  xp: [50, 100, 250, 500],
  purchase: [1, 3, 5, 10],
}

const FREESPIN_VALUE_OPTIONS = [0.2, 0.4, 1, 10, 15] as const
const FREESPIN_AMOUNT_OPTIONS = [10, 15, 50, 100, 250] as const

// =============================================================================
// Random Helpers
// =============================================================================

type RngFunction = () => number

function pickRandom<T>(arr: readonly T[], rng: RngFunction): T {
  const item = arr[Math.floor(rng() * arr.length)]
  if (item === undefined) throw new Error('pickRandom called on empty array')
  return item
}

function randomIntInclusive(min: number, max: number, rng: RngFunction): number {
  return min + Math.floor(rng() * (max - min + 1))
}

// =============================================================================
// Core Logic
// =============================================================================

function generateRewardForType(type: string, rng: RngFunction): RewardAssignment {
  // Icon-only types — no amount or text
  if (type === 'rr' || type === 'collectiblePack') return { type }

  if (type === 'freespins') {
    return {
      type,
      valuePerSpin: pickRandom(FREESPIN_VALUE_OPTIONS, rng),
      amount: pickRandom(FREESPIN_AMOUNT_OPTIONS, rng),
    }
  }

  const presets = PRESET_AMOUNTS[type]
  if (presets) return { type, amount: pickRandom(presets, rng) }

  return { type, amount: pickRandom([10, 50, 100, 500], rng) }
}

/**
 * Select which reward types to show for a given slot count.
 */
function selectRewardTypes(availableTypes: string[], slotCount: number): string[] {
  if (slotCount >= availableTypes.length) return [...availableTypes]

  const prioritized = [...availableTypes].sort((a, b) => {
    const aIdx = REWARD_PRIORITY.indexOf(a as (typeof REWARD_PRIORITY)[number])
    const bIdx = REWARD_PRIORITY.indexOf(b as (typeof REWARD_PRIORITY)[number])
    return (aIdx === -1 ? REWARD_PRIORITY.length : aIdx) - (bIdx === -1 ? REWARD_PRIORITY.length : bIdx)
  })

  return prioritized.slice(0, slotCount)
}

/**
 * Collect all unique reward types across all offers' templates.
 */
function getAvailableTypes(offers: Offer[]): string[] {
  const typeSet = new Set<string>()

  for (const offer of offers) {
    if (offer.rewardTemplates) {
      for (const key of Object.keys(offer.rewardTemplates)) {
        typeSet.add(key)
      }
    }
  }

  typeSet.add('rr')
  typeSet.add('xp')
  typeSet.add('collectiblePack')

  return [...typeSet]
}

/**
 * Generate random reward assignments for all offers that have templates.
 * Each offer independently gets 1-4 random reward types (capped by slotCount).
 */
export function generateRandomRewards(
  offers: Offer[],
  slotCount: number,
  rng: RngFunction = Math.random,
): RewardAssignments {
  const result: RewardAssignments = {}
  const availableTypes = getAvailableTypes(offers)
  const maxTypes = Math.min(4, Math.max(1, slotCount))

  for (const offer of offers) {
    if (!offer.rewardTemplates) continue
    // Per offer: randomly swap rr/collectiblePack so both appear across offers
    const offerTypes = availableTypes.filter((t) => t !== (rng() > 0.5 ? 'rr' : 'collectiblePack'))
    const typeCount = randomIntInclusive(1, maxTypes, rng)
    const selectedTypes = selectRewardTypes(offerTypes, typeCount)
    result[offer.offerKey] = selectedTypes.map((type) => generateRewardForType(type, rng))
  }

  return result
}

/**
 * Get available slot variant keys across all offers (e.g., ['1','2','3','4']).
 */
export function getAvailableSlotCounts(offers: Offer[]): string[] {
  const keys = new Set<string>()
  for (const offer of offers) {
    if (offer.rewardSlots) {
      for (const key of Object.keys(offer.rewardSlots)) {
        keys.add(key)
      }
    }
  }
  return [...keys].sort((a, b) => Number(a) - Number(b))
}

/** Format a number with K suffix for thousands. */
function formatK(amt: number): string {
  if (amt >= 1000) {
    const k = amt / 1000
    return `${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}K`
  }
  if (amt % 1 !== 0) {
    return parseFloat(amt.toFixed(2)).toString()
  }
  return String(amt)
}

/**
 * Format a reward amount for display.
 */
export function formatRewardAmount(assignment: RewardAssignment): string {
  if (assignment.type === 'rr' || assignment.type === 'collectiblePack') return ''

  const amt = assignment.amount ?? 0
  const formatted = formatK(amt)

  if (assignment.type === 'gc') return `GC ${formatted}`
  if (assignment.type === 'sc') return `SC ${formatted}`
  if (assignment.type === 'freespins') return formatted

  return formatted
}

/** Format the value-per-spin for freespins display. */
export function formatFreespinValue(assignment: RewardAssignment): string {
  if (assignment.type !== 'freespins') return ''
  const val = assignment.valuePerSpin ?? 0
  return `SC ${formatK(val)}`
}
