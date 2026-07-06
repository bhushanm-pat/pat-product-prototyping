import { describe, expect, it } from 'vitest'
import { formatDailyLoginGc, formatDailyLoginSc } from '@/app/data/daily-login/dailyLoginCore'
import {
  getJackpotaDailyGrants,
  getJackpotaDailyReward,
  getJackpotaDailyView,
  JACKPOTA_DAILY_TOTAL_DAYS,
} from '@/app/data/daily-login/jackpotaDailyLogin'

describe('jackpotaDailyLogin', () => {
  it('exposes a 7-day ladder', () => {
    expect(JACKPOTA_DAILY_TOTAL_DAYS).toBe(7)
  })

  it('keeps the shop daily promise on the mock day-3 anchor', () => {
    expect(getJackpotaDailyReward(3)).toMatchObject({ gc: 200_000, sc: 1, isBonus: true })
  })

  it('keeps day 6 as a Free Spins continuation reward', () => {
    expect(getJackpotaDailyReward(6)).toMatchObject({ gc: 0, sc: 0, fs: 10, isBonus: true })
  })

  it('day 7 is the prize chest reveal', () => {
    expect(getJackpotaDailyReward(7).isMystery).toBe(true)
  })

  it('clamps out-of-range days to the table bounds', () => {
    expect(getJackpotaDailyReward(0).day).toBe(1)
    expect(getJackpotaDailyReward(99).day).toBe(7)
  })

  it('grants GC then SC for the day-3 dual-currency prize', () => {
    expect(getJackpotaDailyGrants(3)).toEqual([
      { type: 'GC', amount: 200_000 },
      { type: 'SC', amount: 1 },
    ])
  })

  it('grants Free Spins as the day-6 prize', () => {
    expect(getJackpotaDailyGrants(6)).toEqual([{ type: 'FS', amount: 10 }])
  })

  it('maps claimed / today / locked statuses against the streak', () => {
    const view = getJackpotaDailyView(3, false)
    expect(view.find((d) => d.day === 1)?.status).toBe('claimed')
    expect(view.find((d) => d.day === 2)?.status).toBe('claimed')
    expect(view.find((d) => d.day === 3)?.status).toBe('today')
    expect(view.find((d) => d.day === 4)?.status).toBe('locked')
    expect(view.find((d) => d.day === 7)?.status).toBe('locked')
  })

  it('after claiming, the current day is no longer "today"', () => {
    const view = getJackpotaDailyView(4, true)
    expect(view.find((d) => d.day === 3)?.status).toBe('claimed')
    expect(view.find((d) => d.day === 4)?.status).toBe('locked')
    expect(view.some((d) => d.status === 'today')).toBe(false)
  })

  it('marks the whole ladder claimed at the day-7 cap', () => {
    const view = getJackpotaDailyView(7, true)
    expect(view.find((d) => d.day === 7)?.status).toBe('claimed')
  })

  it('formats currencies for display', () => {
    expect(formatDailyLoginGc(200_000)).toBe('200,000')
    expect(formatDailyLoginSc(1)).toBe('1.00')
  })
})
