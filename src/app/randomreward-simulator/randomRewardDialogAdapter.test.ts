import { describe, expect, it, vi } from 'vitest'

import type { ActiveRandomReward, GeneratedPrize } from '@/app/randomreward-simulator'
import {
  convertToRandomReward,
  openSimulatorRandomRewardWheel,
  resolveWinningPrizeIndex,
} from '@/app/randomreward-simulator/randomRewardDialogAdapter'

const GENERATED_PRIZES: GeneratedPrize[] = [
  { type: 'GC', amount: 10_000, label: '10K GC' },
  { type: 'SC', amount: 10, label: '10 SC' },
  { type: 'NO_WIN', label: 'Try Again' },
]

function buildReward(overrides: Partial<ActiveRandomReward> = {}): ActiveRandomReward {
  const prizes = overrides.prizes ?? GENERATED_PRIZES

  return {
    id: 'reward-1',
    config: {
      theme: 'default',
      name: 'Daily Spin',
      durationMinutes: 30,
      prizes: prizes.map((prize) => ({ ...prize })),
    },
    createdAt: 1_000,
    expiresAt: 2_000,
    status: 'available',
    prizes,
    ...overrides,
  }
}

describe('resolveWinningPrizeIndex', () => {
  it('uses a valid stored wonPrizeIndex first', () => {
    const reward = buildReward({ wonPrize: GENERATED_PRIZES[0], wonPrizeIndex: 2 })

    expect(resolveWinningPrizeIndex(reward, () => 0)).toBe(2)
  })

  it('falls back to the stored wonPrize label when the index is missing', () => {
    const reward = buildReward({ wonPrize: GENERATED_PRIZES[1] })

    expect(resolveWinningPrizeIndex(reward, () => 0)).toBe(1)
  })

  it('uses rng only when no claim result exists', () => {
    expect(resolveWinningPrizeIndex(buildReward(), () => 0.99)).toBe(2)
  })

  it('returns zero for an empty prize table', () => {
    const emptyReward = buildReward({ prizes: [], config: { ...buildReward().config, prizes: [] } })

    expect(resolveWinningPrizeIndex(emptyReward)).toBe(0)
  })
})

describe('convertToRandomReward', () => {
  it('uses the shared winner-index resolver in production-style payloads', () => {
    const converted = convertToRandomReward(buildReward({ wonPrizeIndex: 1 }), 'example.com', () => 0)

    expect(converted.winningItemIndex).toBe(1)
    expect(converted.prizeTable.items.map((item) => item.name)).toEqual(['10K GC', '10 SC', 'Try Again'])
  })

  it('maps every simulator prize type to the production wheel feature key', () => {
    const prizes: GeneratedPrize[] = [
      { type: 'GC', amount: 100, label: 'GC' },
      { type: 'SC', amount: 5, label: 'SC' },
      { type: 'FREE_SPINS', freeSpinsCount: 10, label: 'Free Spins' },
      { type: 'XP', amount: 20, label: 'XP' },
      { type: 'PURCHASE_OFFER', discount: 30, label: 'Offer' },
      { type: 'NO_WIN', label: 'No Win' },
      { type: 'COLLECTIBLE_PACK', packType: 'basic', label: 'Pack' },
      { type: 'AVATAR_FRAME', frameId: 'finisher', label: 'Frame' },
      { type: 'AVATAR', avatarId: 'ranger', label: 'Avatar' },
    ]
    const converted = convertToRandomReward(buildReward({ prizes, config: { ...buildReward().config, prizes } }))

    expect(converted.prizeTable.items.map((item) => item.prizes[0]?.featureKey)).toEqual([
      'gc',
      'sc',
      'free_spin',
      'xp_variant',
      'purchase_offer',
      'no_win',
      'collectible_pack',
      'avatar_frame',
      'avatar',
    ])
  })
})

describe('openSimulatorRandomRewardWheel', () => {
  it('clears old wheel rewards, assigns the converted reward, and opens its code', () => {
    const actions = {
      clearAllRewards: vi.fn(),
      assignReward: vi.fn(),
      openWheel: vi.fn(),
    }

    const converted = openSimulatorRandomRewardWheel(
      buildReward({ id: 'reward-bridge', wonPrizeIndex: 1 }),
      'example.com',
      actions,
    )
    const clearOrder = actions.clearAllRewards.mock.invocationCallOrder[0] ?? 0
    const assignOrder = actions.assignReward.mock.invocationCallOrder[0] ?? 0
    const openOrder = actions.openWheel.mock.invocationCallOrder[0] ?? 0

    expect(actions.clearAllRewards).toHaveBeenCalledTimes(1)
    expect(converted.code).toBe('reward-bridge')
    expect(converted.termUrl).toBe('https://www.example.com/terms')
    expect(actions.openWheel).toHaveBeenCalledWith(converted.code)
    expect(actions.assignReward).toHaveBeenCalledWith(converted)
    expect(clearOrder).toBeLessThan(assignOrder)
    expect(assignOrder).toBeLessThan(openOrder)
  })
})
