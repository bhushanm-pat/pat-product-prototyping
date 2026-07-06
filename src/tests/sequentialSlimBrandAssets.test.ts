import { describe, expect, it } from 'vitest'
import {
  resolveSequentialSlimHeaderImage,
  resolveSequentialSlimLockedBadge,
  resolveSequentialSlimRewardIcon,
} from '@/app/utils/sequentialSlimBrandAssets'

const SEQUENTIAL_SLIM_BRANDS = ['jackpota', 'ace', 'spindoo'] as const

describe('resolveSequentialSlimHeaderImage', () => {
  it('returns the active header for supported brands by default', () => {
    for (const brand of SEQUENTIAL_SLIM_BRANDS) {
      expect(resolveSequentialSlimHeaderImage(brand, undefined)).toBe(
        `/assets/images/${brand}/questlines/sequential-header.png`,
      )
    }
  })

  it('returns the completed and failed headers by overall status', () => {
    expect(resolveSequentialSlimHeaderImage('jackpota', 'completed')).toBe(
      '/assets/images/jackpota/questlines/sequential-header-completed.png',
    )
    expect(resolveSequentialSlimHeaderImage('ace', 'failed')).toBe(
      '/assets/images/ace/questlines/sequential-header-failed.png',
    )
    expect(resolveSequentialSlimHeaderImage('spindoo', 'expired')).toBe(
      '/assets/images/spindoo/questlines/sequential-header.png',
    )
  })

  it('returns null for non sequential-slim brands so callers fall back', () => {
    expect(resolveSequentialSlimHeaderImage('megabonanza', 'completed')).toBeNull()
    expect(resolveSequentialSlimHeaderImage('playfame', undefined)).toBeNull()
  })
})

describe('resolveSequentialSlimLockedBadge', () => {
  it('returns brand locked badges and null elsewhere', () => {
    expect(resolveSequentialSlimLockedBadge('jackpota')).toBe(
      '/assets/images/jackpota/questlines/quest-locked-badge.png',
    )
    expect(resolveSequentialSlimLockedBadge('megabonanza')).toBeNull()
    expect(resolveSequentialSlimLockedBadge('playfame')).toBeNull()
  })
})

describe('resolveSequentialSlimRewardIcon', () => {
  it('maps known reward types to brand icons', () => {
    expect(resolveSequentialSlimRewardIcon('jackpota', 'GC', '/fallback.webp')).toBe(
      '/assets/images/jackpota/dialogs/reward-gc.png',
    )
    expect(resolveSequentialSlimRewardIcon('ace', 'SC', '/fallback.webp')).toBe(
      '/assets/images/ace/dialogs/reward-sc.png',
    )
    expect(resolveSequentialSlimRewardIcon('spindoo', 'FREE_SPINS', '/fallback.webp')).toBe(
      '/assets/images/spindoo/dialogs/reward-free-spins.png',
    )
    expect(resolveSequentialSlimRewardIcon('jackpota', 'COLLECTIBLE_PACK', '/fallback.webp')).toBe(
      '/assets/images/jackpota/dialogs/reward-card-pack.png',
    )
    expect(resolveSequentialSlimRewardIcon('ace', 'RANDOM', '/fallback.webp')).toBe(
      '/assets/images/ace/dialogs/reward-random.png',
    )
  })

  it('falls back for unmapped reward types and unsupported brands', () => {
    expect(resolveSequentialSlimRewardIcon('jackpota', 'BADGE', '/fallback.webp')).toBe('/fallback.webp')
    expect(resolveSequentialSlimRewardIcon('megabonanza', 'GC', '/mb-gc.png')).toBe('/mb-gc.png')
    expect(resolveSequentialSlimRewardIcon('playfame', 'GC', '/pf-gc.png')).toBe('/pf-gc.png')
  })
})
