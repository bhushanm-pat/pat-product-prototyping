import { describe, expect, it } from 'vitest'
import {
  getDailyBonusBrandDomain,
  getDailyBonusProgressPercent,
  getDailyRewardAmountClass,
  getDailyRewardAmountText,
  getDailyRewardIconSrc,
  getDailyRewardLayout,
  getDailyRewardStatus,
  hasClaimableDailyReward,
  hasDailyRewardSecondarySc,
  type DailyReward,
} from './DailyBonusDialog.model'

const reward = (overrides: Partial<DailyReward> = {}): DailyReward => ({
  day: 1,
  type: 'GC',
  amount: 1000,
  claimed: false,
  isToday: false,
  isLocked: false,
  ...overrides,
})

describe('DailyBonusDialog.model', () => {
  it('clamps progress percent to the reward journey bounds', () => {
    expect([
      getDailyBonusProgressPercent(-1, 7),
      getDailyBonusProgressPercent(3.5, 7),
      getDailyBonusProgressPercent(10, 7),
      getDailyBonusProgressPercent(3, 0),
    ]).toEqual([0, 50, 100, 0])
  })

  it('resolves reward card status from claim and lock state', () => {
    expect([
      getDailyRewardStatus(reward({ claimed: true, isToday: true, isLocked: false }), true),
      getDailyRewardStatus(reward({ claimed: false, isToday: true, isLocked: false }), true),
      getDailyRewardStatus(reward({ claimed: false, isToday: true, isLocked: false }), false),
      getDailyRewardStatus(reward({ claimed: false, isToday: false, isLocked: true }), true),
    ]).toEqual(['claimed', 'active', 'timer', 'locked'])
  })

  it('formats reward assets, amount text, and amount color classes by type and status', () => {
    expect([
      getDailyRewardIconSrc('SC'),
      getDailyRewardIconSrc('FS'),
      getDailyRewardAmountText(reward({ type: 'SC', amount: 1.5 })),
      getDailyRewardAmountText(reward({ type: 'FS', amount: 20 })),
      getDailyRewardAmountText(reward({ type: 'GC', amount: 12000 })),
      getDailyRewardAmountClass('SC', 'active'),
      getDailyRewardAmountClass('GC', 'claimed'),
    ]).toEqual([
      '/assets/images/rewards/sweeps-coins.webp',
      '/assets/images/rewards/free-spins.webp',
      '1.50',
      '20',
      '12K',
      'text-[var(--color-primary-green)]',
      'text-[var(--color-text-muted)]',
    ])
  })

  it('splits reward cards into regular rows and final full-width card', () => {
    const rewards = Array.from({ length: 7 }, (_, index) => reward({ day: index + 1, amount: index + 1 }))

    expect(getDailyRewardLayout(rewards)).toEqual({
      regularRewards: rewards.slice(0, 6),
      finalReward: rewards[6],
      rewardRows: [rewards.slice(0, 3), rewards.slice(3, 6)],
    })
  })

  it('detects claimable and secondary-SC reward states', () => {
    expect(
      hasClaimableDailyReward(
        [reward({ day: 1, isToday: false }), reward({ day: 2, isToday: true, claimed: false })],
        true,
      ),
    ).toBe(true)
    expect(hasClaimableDailyReward([reward({ isToday: true, claimed: true })], true)).toBe(false)
    expect(hasDailyRewardSecondarySc(reward({ scAmount: 0 }))).toBe(false)
    expect(hasDailyRewardSecondarySc(reward({ scAmount: 2.5 }))).toBe(true)
  })

  it('falls back to PlayFame for missing legal-link domain', () => {
    expect(getDailyBonusBrandDomain(undefined)).toBe('playfame.com')
    expect(getDailyBonusBrandDomain('megabonanza.com')).toBe('megabonanza.com')
  })
})
