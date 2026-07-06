import { describe, expect, it } from 'vitest'
import { lotteries, lotteryThemes } from '@/backoffice/data'
import type { Lottery, LotteryTheme } from '@/backoffice/data/games/lotteryTypes'
import {
  getGoldenTicketMultiplierOptions,
  getLockedLotterySummary,
  getLotteryThemeOptions,
  shouldShowActiveLotteryWarning,
} from '@/backoffice/components/pages/lotteries/templateFormHelpers'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const baseLottery = first(lotteries, 'lottery')
const baseTheme = first(lotteryThemes, 'lotteryTheme')

const makeLottery = (overrides: Partial<Lottery>): Lottery => ({
  ...baseLottery,
  ...overrides,
})

const makeTheme = (overrides: Partial<LotteryTheme>): LotteryTheme => ({
  ...baseTheme,
  ...overrides,
})

describe('templateFormHelpers', () => {
  it('builds active theme options with no-theme sentinel', () => {
    const themes = [
      makeTheme({ id: 10, name: 'Active Theme', active: true }),
      makeTheme({ id: 11, name: 'Inactive Theme', active: false }),
    ]

    expect(getLotteryThemeOptions(themes)).toEqual([
      { value: '', label: 'No theme' },
      { value: '10', label: 'Active Theme' },
    ])
  })

  it('builds golden ticket multiplier options', () => {
    expect(getGoldenTicketMultiplierOptions()).toEqual([
      { value: '0x', label: '0x (No conversion)' },
      { value: '0.5x', label: '0.5x' },
      { value: '1x', label: '1x (Default)' },
      { value: '1.5x', label: '1.5x' },
      { value: '2x', label: '2x' },
      { value: '2.5x', label: '2.5x' },
      { value: '3x', label: '3x' },
      { value: '4x', label: '4x' },
      { value: '5x', label: '5x' },
      { value: '10x', label: '10x' },
    ])
  })

  it('builds locked lottery summary display values', () => {
    const lottery = makeLottery({
      startAt: '2026-04-01T12:00:00Z',
      endAt: '2026-04-30T12:00:00Z',
      participantCount: 12345,
    })

    expect(getLockedLotterySummary(lottery)).toEqual({
      startAt: new Date('2026-04-01T12:00:00Z').toLocaleDateString(),
      endAt: new Date('2026-04-30T12:00:00Z').toLocaleDateString(),
      participants: '12,345',
    })
    expect(getLockedLotterySummary(null)).toEqual({ startAt: '-', endAt: null, participants: '0' })
  })

  it('shows active warning only for active unlocked lotteries', () => {
    expect(shouldShowActiveLotteryWarning(makeLottery({ status: 'active' }), false)).toBe(true)
    expect(shouldShowActiveLotteryWarning(makeLottery({ status: 'active' }), true)).toBe(false)
    expect(shouldShowActiveLotteryWarning(makeLottery({ status: 'draft' }), false)).toBe(false)
    expect(shouldShowActiveLotteryWarning(null, false)).toBe(false)
  })
})
