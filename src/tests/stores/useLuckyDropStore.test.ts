import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import {
  getLuckyDropChanceCopy,
  LUCKY_DROP_RATE,
  rollLuckyDropMultiplier,
  useLuckyDropStore,
} from '@/app/stores/offers/useLuckyDropStore'

function queuedRng(values: readonly number[]): () => number {
  let index = 0
  return () => {
    const value = values[index] ?? 0
    index += 1
    return value
  }
}

describe('useLuckyDropStore', () => {
  beforeEach(() => {
    useLuckyDropStore.getState().reset()
    useWalletStore.getState().setGC(0)
  })

  afterEach(() => {
    useLuckyDropStore.getState().reset()
    vi.restoreAllMocks()
  })

  it('credits (multiplier - 1) x package GC to the wallet on a forced strike', () => {
    useLuckyDropStore.getState().queueForcedDrops([3])

    const drop = useLuckyDropStore.getState().rollForPurchase('jackpota', 1_500_000)

    expect(drop).toEqual({ multiplier: 3, bonusGc: 3_000_000 })
    expect(useWalletStore.getState().gc).toBe(3_000_000)
    expect(useLuckyDropStore.getState().lastDrop).toEqual(drop)
  })

  it('returns null and credits nothing on a forced no-strike', () => {
    useLuckyDropStore.getState().queueForcedDrops([null])

    const drop = useLuckyDropStore.getState().rollForPurchase('megabonanza', 4_000_000)

    expect(drop).toBeNull()
    expect(useWalletStore.getState().gc).toBe(0)
    expect(useLuckyDropStore.getState().lastDrop).toBeNull()
  })

  it('never rolls for playfame even with a forced strike queued', () => {
    useLuckyDropStore.getState().queueForcedDrops([5])

    const drop = useLuckyDropStore.getState().rollForPurchase('playfame', 9_000_000)

    expect(drop).toBeNull()
    expect(useWalletStore.getState().gc).toBe(0)
    // queue is untouched: the gate rejects before consuming
    expect(useLuckyDropStore.getState().forcedQueue).toEqual([5])
  })

  it('rolls for every supported brand', () => {
    for (const brand of ['ace', 'spindoo', 'jackpota', 'megabonanza'] as const) {
      useLuckyDropStore.getState().reset()
      useWalletStore.getState().setGC(0)
      useLuckyDropStore.getState().queueForcedDrops([2])

      const drop = useLuckyDropStore.getState().rollForPurchase(brand, 250_000)

      expect(drop?.multiplier).toBe(2)
      expect(useWalletStore.getState().gc).toBe(250_000)
    }
  })

  it('consumes forced outcomes in order', () => {
    useLuckyDropStore.getState().queueForcedDrops([2, null, 5])

    expect(useLuckyDropStore.getState().rollForPurchase('ace', 100)?.multiplier).toBe(2)
    expect(useLuckyDropStore.getState().rollForPurchase('ace', 100)).toBeNull()
    expect(useLuckyDropStore.getState().rollForPurchase('ace', 100)?.multiplier).toBe(5)
  })

  it('ignores non-positive GC amounts', () => {
    useLuckyDropStore.getState().queueForcedDrops([5])

    expect(useLuckyDropStore.getState().rollForPurchase('jackpota', 0)).toBeNull()
    expect(useWalletStore.getState().gc).toBe(0)
  })

  it('uses the configured rate for random rolls', () => {
    expect(rollLuckyDropMultiplier(queuedRng([LUCKY_DROP_RATE - 0.001, 0]))).toBe(2)
    expect(rollLuckyDropMultiplier(queuedRng([LUCKY_DROP_RATE + 0.001]))).toBeNull()
  })

  it('picks multipliers from the weighted table', () => {
    expect(rollLuckyDropMultiplier(queuedRng([0, 0.69]))).toBe(2)
    expect(rollLuckyDropMultiplier(queuedRng([0, 0.7]))).toBe(3)
    expect(rollLuckyDropMultiplier(queuedRng([0, 0.99]))).toBe(5)
  })

  it('derives disclosure copy from the configured rate', () => {
    expect(getLuckyDropChanceCopy()).toBe(`1 in ${String(Math.round(1 / LUCKY_DROP_RATE))}`)
  })

  it('clearLastDrop clears only the result, reset clears the queue too', () => {
    useLuckyDropStore.getState().queueForcedDrops([2, 3])
    useLuckyDropStore.getState().rollForPurchase('ace', 100)

    useLuckyDropStore.getState().clearLastDrop()
    expect(useLuckyDropStore.getState().lastDrop).toBeNull()
    expect(useLuckyDropStore.getState().forcedQueue).toEqual([3])

    useLuckyDropStore.getState().reset()
    expect(useLuckyDropStore.getState().forcedQueue).toEqual([])
  })
})
