import type { PrizeItem } from './types'
import { blankPrizeItem } from './types'

/** Hard lower bound on the number of prize items. */
export const MIN_PRIZE_ITEMS = 3
/** Hard upper bound on the number of prize items. */
export const MAX_PRIZE_ITEMS = 8
/** Probability sum target in integer thousandths (100.000%). */
export const PROBABILITY_TOTAL_THOUSANDTHS = 100_000

/** Round a number to 3 decimals using half-up rounding via `Math.round`. */
export function round3(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.round(value * 1000) / 1000
}

/** Convert a probability in percent to integer thousandths (round-half-up). */
export function toThousandths(probability: number): number {
  if (!Number.isFinite(probability)) return 0
  return Math.round(probability * 1000)
}

/** Sum the probabilities in integer thousandths (safe against float drift). */
export function probabilitySumThousandths(items: readonly PrizeItem[]): number {
  let total = 0
  for (const item of items) total += toThousandths(item.probability)
  return total
}

/** Sum the probabilities as a 3-decimal percentage (for display). */
export function probabilitySum(items: readonly PrizeItem[]): number {
  return probabilitySumThousandths(items) / 1000
}

/** True iff the sum of item probabilities equals exactly 100.000%. */
export function sumsToHundred(items: readonly PrizeItem[]): boolean {
  return probabilitySumThousandths(items) === PROBABILITY_TOTAL_THOUSANDTHS
}

/** Re-number item.rank to 1..N in list order. */
export function rerankItems(items: readonly PrizeItem[]): PrizeItem[] {
  return items.map((item, index) => ({ ...item, rank: index + 1 }))
}

/**
 * Rewrite probabilities to an even split across N items. The last item
 * absorbs any rounding residual so the sum equals exactly 100.000%.
 */
export function equalize(items: readonly PrizeItem[]): PrizeItem[] {
  if (items.length === 0) return []
  const itemCount = items.length
  const baseThousandths = Math.round(PROBABILITY_TOTAL_THOUSANDTHS / itemCount)
  const base = baseThousandths / 1000
  const lastThousandths = PROBABILITY_TOTAL_THOUSANDTHS - baseThousandths * (itemCount - 1)
  return items.map((item, index) => ({
    ...item,
    probability: index === itemCount - 1 ? lastThousandths / 1000 : base,
  }))
}

/**
 * Rescale existing probabilities proportionally so their sum equals 100.000%.
 * When the current sum is zero (everything blank) falls back to equalize.
 * Last item absorbs the rounding residual.
 */
export function normalizeToHundred(items: readonly PrizeItem[]): PrizeItem[] {
  if (items.length === 0) return []
  const totalThousandths = probabilitySumThousandths(items)
  if (totalThousandths <= 0) return equalize(items)

  const itemCount = items.length
  const scaled = items.map((item) =>
    Math.round((toThousandths(item.probability) * PROBABILITY_TOTAL_THOUSANDTHS) / totalThousandths),
  )
  const consumed = scaled.slice(0, itemCount - 1).reduce((sum, thousandths) => sum + thousandths, 0)
  scaled[itemCount - 1] = PROBABILITY_TOTAL_THOUSANDTHS - consumed
  return items.map((item, index) => ({
    ...item,
    probability: (scaled[index] ?? 0) / 1000,
  }))
}

/**
 * Swap two prize items by index and rerank. Out-of-range indices return the
 * list unchanged (reranked). Used by the per-item up/down buttons.
 */
export function swapAt(items: readonly PrizeItem[], i: number, j: number): PrizeItem[] {
  if (i === j) return rerankItems(items)
  if (i < 0 || j < 0 || i >= items.length || j >= items.length) {
    return rerankItems(items)
  }
  const copy = items.slice()
  const first = copy[i]
  const second = copy[j]
  if (first === undefined || second === undefined) return rerankItems(items)
  copy[i] = second
  copy[j] = first
  return rerankItems(copy)
}

/**
 * Append a new blank prize item to the list (rank N+1, probability 0).
 * No-op if the list already has MAX_PRIZE_ITEMS entries.
 */
export function addItem(items: readonly PrizeItem[]): PrizeItem[] {
  if (items.length >= MAX_PRIZE_ITEMS) return items.slice()
  return [...items, blankPrizeItem(items.length + 1, 0)]
}

/**
 * Remove the prize item at the given index and rerank.
 * No-op if the list is already at MIN_PRIZE_ITEMS or the index is invalid.
 */
export function removeItemAt(items: readonly PrizeItem[], index: number): PrizeItem[] {
  if (items.length <= MIN_PRIZE_ITEMS) return items.slice()
  if (index < 0 || index >= items.length) return items.slice()
  return rerankItems(items.filter((_, itemIndex) => itemIndex !== index))
}

/**
 * Amount (in percent) the given item still needs to absorb for the table to
 * sum to 100%.
 */
export function remainingForItem(items: readonly PrizeItem[], index: number): number {
  if (index < 0 || index >= items.length) return 0
  const otherThousandths = items.reduce(
    (sum, item, itemIndex) => (itemIndex === index ? sum : sum + toThousandths(item.probability)),
    0,
  )
  const diff = PROBABILITY_TOTAL_THOUSANDTHS - otherThousandths
  if (diff <= 0) return 0
  const currentItem = items[index]
  if (currentItem === undefined) return 0
  const current = toThousandths(currentItem.probability)
  if (diff <= current) return 0
  return (diff - current) / 1000
}

/**
 * Push `100 - sum(other items)` into the item at `index`, clamped to the
 * valid probability range. Reranks.
 */
export function equalizeRemainingInto(items: readonly PrizeItem[], index: number): PrizeItem[] {
  if (index < 0 || index >= items.length) return items.slice()
  const otherThousandths = items.reduce(
    (sum, item, itemIndex) => (itemIndex === index ? sum : sum + toThousandths(item.probability)),
    0,
  )
  const targetThousandths = Math.max(0, PROBABILITY_TOTAL_THOUSANDTHS - otherThousandths)
  return items.map((item, itemIndex) =>
    itemIndex === index ? { ...item, probability: targetThousandths / 1000 } : item,
  )
}

/**
 * Generate a random prize table seeded with `count` items whose probabilities
 * sum to exactly 100.000%. `rng` is injected to keep the function deterministic
 * in tests.
 */
export function generateRandomPrizeTable(count: number, rng: () => number = Math.random): PrizeItem[] {
  const itemCount = Number.isFinite(count)
    ? Math.min(MAX_PRIZE_ITEMS, Math.max(MIN_PRIZE_ITEMS, Math.trunc(count)))
    : MIN_PRIZE_ITEMS

  const raw: number[] = []
  let total = 0
  for (let index = 0; index < itemCount; index += 1) {
    const weight = Math.max(0.01, rng())
    raw.push(weight)
    total += weight
  }
  const scaledThousandths: number[] = new Array<number>(itemCount)
  let consumed = 0
  for (let index = 0; index < itemCount - 1; index += 1) {
    const thousandths = Math.max(1, Math.round(((raw[index] ?? 0) / total) * PROBABILITY_TOTAL_THOUSANDTHS))
    scaledThousandths[index] = thousandths
    consumed += thousandths
  }
  scaledThousandths[itemCount - 1] = Math.max(1, PROBABILITY_TOTAL_THOUSANDTHS - consumed)

  const gcAmounts: readonly string[] = ['100', '500', '1000', '5000', '10000', '50000', '100000']

  return scaledThousandths.map((thousandths, index) => {
    const amountIndex = Math.max(0, Math.min(gcAmounts.length - 1, Math.floor(rng() * gcAmounts.length)))
    const item = blankPrizeItem(index + 1, thousandths / 1000)
    item.name = `Prize ${String(index + 1)}`
    item.draftRewards = [
      {
        type: 'gc_coin',
        rewardCode: null,
        name: null,
        rank: 1,
        gcAmount: gcAmounts[amountIndex] ?? gcAmounts[0] ?? '1000',
      },
    ]
    return item
  })
}
