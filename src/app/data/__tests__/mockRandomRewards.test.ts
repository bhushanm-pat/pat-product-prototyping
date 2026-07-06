import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  createDailyWheelReward,
  createRandomReward,
  LOYALTY_WHEEL_REWARD,
  PREMIUM_PRIZE_TABLE,
  STANDARD_PRIZE_TABLE,
} from '@/app/data/mockRandomRewards'
import { getDefaultRewardAvatarId } from '@/shared/gamification/avatarCatalog'

const ONE_DAY = 24 * 60 * 60 * 1000

function tableHasPackPrize(table: typeof STANDARD_PRIZE_TABLE): boolean {
  return table.items.some((item) => item.prizes.some((prize) => prize.featureKey === 'collectible_pack'))
}

function tableHasAvatarFramePrize(table: typeof STANDARD_PRIZE_TABLE): boolean {
  return table.items.some((item) => item.prizes.some((prize) => prize.featureKey === 'avatar_frame'))
}

function findAvatarPrize(table: typeof STANDARD_PRIZE_TABLE) {
  return table.items.flatMap((item) => item.prizes).find((prize) => prize.featureKey === 'avatar')
}

describe('mock random reward prize tables', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('include collectible card pack prizes in standard and premium tables', () => {
    expect(tableHasPackPrize(STANDARD_PRIZE_TABLE)).toBe(true)
    expect(tableHasPackPrize(PREMIUM_PRIZE_TABLE)).toBe(true)
  })

  it('includes avatar frame prizes in premium table', () => {
    expect(tableHasAvatarFramePrize(PREMIUM_PRIZE_TABLE)).toBe(true)
  })

  it('includes avatar unlock prizes in premium table', () => {
    expect(findAvatarPrize(PREMIUM_PRIZE_TABLE)).toMatchObject({
      code: 'avatar-reward',
      featureKey: 'avatar',
      data: { avatarId: getDefaultRewardAvatarId() },
    })
  })

  it('has a visible assigned wheel landing on a collectible pack prize', () => {
    const wonItem = LOYALTY_WHEEL_REWARD.prizeTable.items[LOYALTY_WHEEL_REWARD.winningItemIndex]

    expect(wonItem?.prizes[0]).toEqual({
      code: 'pack-diamond',
      featureKey: 'collectible_pack',
      data: { collectiblePackType: 'diamond' },
    })
  })

  it('creates rewards from an explicit timestamp instead of module load time', () => {
    const now = Date.UTC(2026, 5, 7, 12)
    const reward = createDailyWheelReward(now)

    expect(reward.createdAt).toBe(now)
    expect(reward.expiresAt).toBe(now + ONE_DAY)
  })

  it('uses one captured timestamp for generated random rewards', () => {
    const now = Date.UTC(2026, 5, 7, 13)
    vi.useFakeTimers()
    vi.setSystemTime(now)

    const reward = createRandomReward()

    expect(reward.code).toContain(`reward-${String(now)}-`)
    expect(reward.createdAt).toBe(now)
    expect(reward.expiresAt).toBe(now + ONE_DAY)
  })
})
