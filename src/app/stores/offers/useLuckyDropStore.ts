/**
 * Lucky Drop Store
 *
 * Mystery Gold-Coin multiplier rolled once per completed shop package
 * purchase on supported brands. The roll is platform-side, identical for
 * every buyer, and pays bonus GC only — purchased GC and promotional
 * Free SC amounts are never altered (entertainment-side generosity; zero
 * sweepstakes implications). The disclosed chance is derived from the
 * configured rate so displayed copy can never drift from behavior.
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import type { BrandId } from '@/app/brands/_types'
import { PROTOTYPE_TARGET_BRANDS } from '@/app/data/prototypes/targetBrands'
import { useWalletStore } from '@/app/stores/core/useWalletStore'

type RngFunction = () => number

export type LuckyDropMultiplier = 2 | 3 | 5

export interface LuckyDrop {
  multiplier: LuckyDropMultiplier
  /** Extra GC on top of the package: (multiplier - 1) * package GC */
  bonusGc: number
}

/** Chance that a shop package purchase strikes a Lucky Drop. */
export const LUCKY_DROP_RATE = 0.2

/** Weighted multiplier table used when a purchase strikes. Weights sum to 1. */
export const LUCKY_DROP_TABLE: ReadonlyArray<{ multiplier: LuckyDropMultiplier; weight: number }> = [
  { multiplier: 2, weight: 0.7 },
  { multiplier: 3, weight: 0.25 },
  { multiplier: 5, weight: 0.05 },
]

/** Brands where the Lucky Drop runs. PlayFame stays baseline. */
export const LUCKY_DROP_BRANDS: ReadonlySet<BrandId> = PROTOTYPE_TARGET_BRANDS

/**
 * Returns the player-facing chance copy derived from the configured rate.
 *
 * @returns Frequency phrasing such as `'1 in 5'`.
 * @example getLuckyDropChanceCopy() // '1 in 5'
 */
export function getLuckyDropChanceCopy(): string {
  return `1 in ${String(Math.round(1 / LUCKY_DROP_RATE))}`
}

/**
 * Returns the storefront disclosure sentence shared by every brand footer.
 *
 * @returns Full Lucky Drop disclosure copy derived from the configured rate.
 */
export function getLuckyDropDisclosureCopy(): string {
  return `Lucky Drop: ${getLuckyDropChanceCopy()} Gold Coin packages strikes a Lucky Drop — extra Gold Coins on top of your package.`
}

interface LuckyDropState {
  lastDrop: LuckyDrop | null
  /** Highest multiplier struck this session (0 = no strike yet). */
  bestMultiplier: 0 | LuckyDropMultiplier
  /** Total strikes this session. */
  strikeCount: number
  /** Demo/e2e determinism: queued outcomes consumed before random rolls. */
  forcedQueue: (LuckyDropMultiplier | null)[]
}

interface LuckyDropActions {
  /**
   * Rolls for a completed shop package purchase. Brand-gated; on strike the
   * bonus GC is credited to the wallet immediately so a fast continue tap
   * can never lose it.
   */
  rollForPurchase: (brandId: BrandId, gcAmount: number) => LuckyDrop | null
  /** Queues deterministic outcomes (multiplier or null for no-strike). */
  queueForcedDrops: (outcomes: (LuckyDropMultiplier | null)[]) => void
  clearLastDrop: () => void
  reset: () => void
}

type LuckyDropStore = LuckyDropState & LuckyDropActions

function pickMultiplier(roll: number): LuckyDropMultiplier {
  let cumulative = 0
  for (const entry of LUCKY_DROP_TABLE) {
    cumulative += entry.weight
    if (roll < cumulative) return entry.multiplier
  }
  return LUCKY_DROP_TABLE[LUCKY_DROP_TABLE.length - 1]?.multiplier ?? 2
}

/**
 * Rolls one Lucky Drop outcome from configured chance and multiplier weights.
 */
export function rollLuckyDropMultiplier(rng: RngFunction = Math.random): LuckyDropMultiplier | null {
  return rng() < LUCKY_DROP_RATE ? pickMultiplier(rng()) : null
}

/**
 * Provides the Lucky Drop store for the mock runtime.
 *
 * @returns Store API holding roll state and deterministic queue controls.
 */
export const useLuckyDropStore = create<LuckyDropStore>((set, get) => ({
  lastDrop: null,
  bestMultiplier: 0,
  strikeCount: 0,
  forcedQueue: [],

  rollForPurchase: (brandId, gcAmount) => {
    if (!LUCKY_DROP_BRANDS.has(brandId) || gcAmount <= 0) return null

    const { forcedQueue } = get()
    let multiplier: LuckyDropMultiplier | null
    if (forcedQueue.length > 0) {
      multiplier = forcedQueue[0] ?? null
      set({ forcedQueue: forcedQueue.slice(1) })
    } else {
      multiplier = rollLuckyDropMultiplier()
    }

    if (multiplier === null) {
      set({ lastDrop: null })
      return null
    }

    const drop: LuckyDrop = { multiplier, bonusGc: (multiplier - 1) * gcAmount }
    useWalletStore.getState().addGC(drop.bonusGc)
    set((state) => ({
      lastDrop: drop,
      bestMultiplier: drop.multiplier > state.bestMultiplier ? drop.multiplier : state.bestMultiplier,
      strikeCount: state.strikeCount + 1,
    }))
    return drop
  },

  queueForcedDrops: (outcomes) => {
    set((state) => ({ forcedQueue: [...state.forcedQueue, ...outcomes] }))
  },

  clearLastDrop: () => {
    set({ lastDrop: null })
  },

  reset: () => {
    set({ lastDrop: null, bestMultiplier: 0, strikeCount: 0, forcedQueue: [] })
  },
}))

/**
 * Provides the Lucky Drop view state for purchase surfaces.
 *
 * @returns Last drop result for the current purchase flow.
 */
export function useLuckyDropData() {
  return useLuckyDropStore(
    useShallow((state) => ({
      lastDrop: state.lastDrop,
      bestMultiplier: state.bestMultiplier,
      strikeCount: state.strikeCount,
    })),
  )
}

/**
 * Provides the Lucky Drop actions for the shop flow and demo tooling.
 *
 * @returns Roll, queue, clear, and reset actions.
 */
export function useLuckyDropActions() {
  return useLuckyDropStore(
    useShallow((state) => ({
      rollForPurchase: state.rollForPurchase,
      queueForcedDrops: state.queueForcedDrops,
      clearLastDrop: state.clearLastDrop,
      reset: state.reset,
    })),
  )
}
