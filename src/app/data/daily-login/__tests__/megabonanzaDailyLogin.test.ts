import { describe, expect, it } from 'vitest'
import { formatDailyLoginGc, formatDailyLoginSc } from '@/app/data/daily-login/dailyLoginCore'
import {
  getMegaBonanzaDailyGrants,
  getMegaBonanzaDailyReward,
  getMegaBonanzaDailyView,
  MEGABONANZA_DAILY_TOTAL_DAYS,
} from '@/app/data/daily-login/megabonanzaDailyLogin'

describe('megabonanzaDailyLogin', () => {
  it('exposes a 7-day ladder', () => {
    expect(MEGABONANZA_DAILY_TOTAL_DAYS).toBe(7)
  })

  it('day 3 is the 2x bonus anchor with a base GC and dual currency', () => {
    const day3 = getMegaBonanzaDailyReward(3)
    expect(day3).toMatchObject({ gc: 500, sc: 0.25, baseGc: 250, isBonus: true })
  })

  it('day 7 is the mystery reveal', () => {
    expect(getMegaBonanzaDailyReward(7).isMystery).toBe(true)
  })

  it('clamps out-of-range days to the table bounds', () => {
    expect(getMegaBonanzaDailyReward(0).day).toBe(1)
    expect(getMegaBonanzaDailyReward(99).day).toBe(7)
  })

  it('grants GC then SC for a dual-currency day', () => {
    expect(getMegaBonanzaDailyGrants(3)).toEqual([
      { type: 'GC', amount: 500 },
      { type: 'SC', amount: 0.25 },
    ])
  })

  it('always grants GC first, then SC when present', () => {
    expect(getMegaBonanzaDailyGrants(7)).toEqual([
      { type: 'GC', amount: 2_500 },
      { type: 'SC', amount: 1 },
    ])
  })

  it('maps claimed / today / locked statuses against the streak', () => {
    const view = getMegaBonanzaDailyView(3, false)
    expect(view.find((d) => d.day === 1)?.status).toBe('claimed')
    expect(view.find((d) => d.day === 2)?.status).toBe('claimed')
    expect(view.find((d) => d.day === 3)?.status).toBe('today')
    expect(view.find((d) => d.day === 4)?.status).toBe('locked')
    expect(view.find((d) => d.day === 7)?.status).toBe('locked')
  })

  it('after claiming, the current day is no longer "today"', () => {
    // claimBonus increments streak to 4 and sets hasClaimed
    const view = getMegaBonanzaDailyView(4, true)
    expect(view.find((d) => d.day === 3)?.status).toBe('claimed')
    expect(view.find((d) => d.day === 4)?.status).toBe('locked')
    expect(view.some((d) => d.status === 'today')).toBe(false)
  })

  it('marks the whole ladder claimed at the day-7 cap', () => {
    const view = getMegaBonanzaDailyView(7, true)
    expect(view.find((d) => d.day === 7)?.status).toBe('claimed')
  })

  it('formats currencies for display', () => {
    expect(formatDailyLoginGc(1_000)).toBe('1,000')
    expect(formatDailyLoginSc(0.25)).toBe('0.25')
    expect(formatDailyLoginSc(1)).toBe('1.00')
  })
})
