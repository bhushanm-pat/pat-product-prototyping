/**
 * Tests for the free reward combo generator.
 *
 * Uses queued RNG injection so every assertion is exact without mutating
 * global randomness.
 */

import { describe, it, expect } from 'vitest'
import { generateRandomFreeCombo } from '@/app/data/random-reward/freeRewardComboGenerator'
import { FREE_REWARD_FEATURE_KEYS } from '@/app/config/freeRewardView'
import { getRewardAvatarIds } from '@/shared/gamification/avatarCatalog'

/** Return deterministic random values from `queue`, then 0. */
function queuedRng(queue: readonly number[]): () => number {
  let index = 0
  return () => {
    if (index < queue.length) {
      const v = queue[index] ?? 0
      index += 1
      return v
    }
    return 0
  }
}

describe('generateRandomFreeCombo', () => {
  it('with count=all returns exactly one prize per free-reward feature key', () => {
    // Requesting all available types yields every free-reward feature key exactly once.
    const combo = generateRandomFreeCombo({
      count: FREE_REWARD_FEATURE_KEYS.length,
      rng: queuedRng([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.25, 0.35, 0.45, 0.55, 0.65, 0.2, 0.3]),
    })

    const keys = combo.map((p) => p.featureKey).sort()
    expect(keys).toEqual([...FREE_REWARD_FEATURE_KEYS].sort())
  })

  it('with allowedTypes=[gc,sc] always returns a gc and an sc prize', () => {
    const combo = generateRandomFreeCombo({ allowedTypes: ['gc', 'sc'], count: 5, rng: queuedRng([0.5, 0.5, 0.5]) })

    expect(combo.map((p) => p.featureKey).sort()).toEqual(['gc', 'sc'])
  })

  it('uses an injected rng for deterministic order and prize payloads', () => {
    const combo = generateRandomFreeCombo({ allowedTypes: ['gc', 'sc'], count: 2, rng: queuedRng([0, 0, 0]) })

    expect(combo).toEqual([
      { code: 'sc', featureKey: 'sc', data: { scAmount: 1 } },
      { code: 'gc', featureKey: 'gc', data: { gcAmount: 1000 } },
    ])
  })

  it('returns [] when allowedTypes is empty', () => {
    const combo = generateRandomFreeCombo({ allowedTypes: [] })
    expect(combo).toEqual([])
  })

  it('gc prize carries a numeric gcAmount drawn from the pool', () => {
    // Force gc selection only, first pool value (1_000).
    const combo = generateRandomFreeCombo({ allowedTypes: ['gc'], count: 1, rng: queuedRng([0]) })

    expect(combo).toHaveLength(1)
    const first = combo[0]
    expect(first?.featureKey).toBe('gc')
    expect(first?.data?.gcAmount).toBe(1000)
  })

  it('free_spin prize populates freeSpinsPrizeInfo.count from the pool', () => {
    const combo = generateRandomFreeCombo({ allowedTypes: ['free_spin'], count: 1, rng: queuedRng([0]) })

    expect(combo[0]?.data?.freeSpinsPrizeInfo?.count).toBe(5)
    expect(combo[0]?.data?.freeSpinsPrizeInfo?.bonusCode).toBe('bonus')
    expect(combo[0]?.data?.freeSpinsPrizeInfo?.productCode).toBe('slots')
  })

  it('collectible_pack prize draws from the known pack types', () => {
    const combo = generateRandomFreeCombo({ allowedTypes: ['collectible_pack'], count: 1, rng: queuedRng([0]) })

    expect(combo[0]?.data?.collectiblePackType).toBe('basic')
  })

  it('avatar prize draws from configured reward avatar ids', () => {
    const rewardAvatarIds = getRewardAvatarIds()
    const combo = generateRandomFreeCombo({ allowedTypes: ['avatar'], count: 1, rng: queuedRng([0.9999]) })

    expect(combo[0]?.data?.avatarId).toBe(rewardAvatarIds.at(-1))
  })

  it('never returns more prizes than the available allowed types', () => {
    const combo = generateRandomFreeCombo({
      allowedTypes: ['gc', 'sc', 'free_spin'],
      count: 99,
      rng: queuedRng([0.9, 0.9, 0.9, 0.9, 0.9]),
    })

    expect(combo).toHaveLength(3)
    expect(new Set(combo.map((p) => p.featureKey)).size).toBe(3)
  })
})
