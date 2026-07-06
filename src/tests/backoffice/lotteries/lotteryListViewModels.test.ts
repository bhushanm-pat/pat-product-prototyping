import { describe, expect, it } from 'vitest'
import { lotteries, lotteryDraws, lotteryThemes } from '@/backoffice/data'
import type { Lottery, LotteryDraw, LotteryTheme } from '@/backoffice/data/games/lotteryTypes'
import {
  filterLotteryDrawOptions,
  filterLotteryDraws,
  filterLotteryTemplates,
  filterLotteryThemes,
  getLotteryDrawOptions,
  getLotteryDrawRows,
  getLotteryTemplateRows,
  getLotteryThemeRows,
  hasLotteryDrawFilters,
  sortLotteryDrawsNewestFirst,
} from '@/backoffice/components/pages/lotteries/lotteryListViewModels'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const baseLottery = first(lotteries, 'lottery')
const baseDraw = first(lotteryDraws, 'lotteryDraw')
const baseTheme = first(lotteryThemes, 'lotteryTheme')

const makeLottery = (overrides: Partial<Lottery>): Lottery => ({
  ...baseLottery,
  ...overrides,
})

const makeTheme = (overrides: Partial<LotteryTheme>): LotteryTheme => ({
  ...baseTheme,
  ...overrides,
})

const makeDraw = (overrides: Partial<LotteryDraw>): LotteryDraw => ({
  ...baseDraw,
  ...overrides,
})

describe('lotteryListViewModels', () => {
  it('filters lottery templates by search, type, and status', () => {
    const rows = [
      makeLottery({
        id: 1,
        code: 'lt-daily',
        name: 'daily jackpot',
        displayName: 'Daily Jackpot',
        type: 'one_time',
        status: 'active',
      }),
      makeLottery({
        id: 2,
        code: 'lt-weekly',
        name: 'weekly jackpot',
        displayName: 'Weekly Jackpot',
        type: 'repeating',
        status: 'draft',
      }),
    ]

    expect(
      filterLotteryTemplates(rows, {
        searchTerm: ' jackpot ',
        type: 'one_time',
        status: 'active',
      }).map((lottery) => lottery.id),
    ).toEqual([1])
  })

  it('filters lottery themes by trimmed case-insensitive name', () => {
    const themes = [makeTheme({ id: 1, name: 'Gold Rush' }), makeTheme({ id: 2, name: 'Blue Night' })]

    expect(filterLotteryThemes(themes, { searchName: ' gold ' }).map((theme) => theme.id)).toEqual([1])
    expect(filterLotteryThemes(themes, { searchName: '' }).map((theme) => theme.id)).toEqual([1, 2])
  })

  it('builds display rows for lottery templates', () => {
    const startAt = '2026-03-01T12:00:00Z'

    expect(
      getLotteryTemplateRows([
        makeLottery({
          id: 10,
          code: 'lt-active',
          displayName: 'Active Lottery',
          type: 'one_time',
          status: 'active',
          testMode: true,
          participantCount: 4,
          startAt,
          endAt: null,
        }),
      ]),
    ).toEqual([
      {
        templateId: 10,
        id: '10',
        code: 'lt-active',
        displayName: 'Active Lottery',
        type: 'one_time',
        status: 'active',
        testMode: true,
        isLocked: true,
        isTerminalState: false,
        startAt: new Date(startAt).toLocaleDateString(),
        endAt: '∞',
      },
    ])
  })

  it('builds display rows for lottery themes', () => {
    expect(
      getLotteryThemeRows([
        makeTheme({
          id: 11,
          name: 'Emerald Theme',
          createdAt: '2026-04-10T12:00:00Z',
          modifiedAt: '2026-04-20T12:00:00Z',
        }),
      ]),
    ).toEqual([
      {
        themeId: 11,
        id: '11',
        name: 'Emerald Theme',
        createdAt: 'Apr 10, 2026',
        modifiedAt: 'Apr 20, 2026',
      },
    ])
  })

  it('builds and filters lottery draw autocomplete options', () => {
    const draws = [
      makeDraw({ id: 1, templateId: 10, templateCode: 'lt-daily', templateName: 'Daily Jackpot' }),
      makeDraw({ id: 2, templateId: 10, templateCode: 'lt-daily', templateName: 'Daily Jackpot' }),
      makeDraw({ id: 3, templateId: 20, templateCode: 'lt-weekly', templateName: 'Weekly Mega' }),
    ]

    const options = getLotteryDrawOptions(draws)

    expect(options).toEqual([
      { id: 10, code: 'lt-daily', name: 'Daily Jackpot' },
      { id: 20, code: 'lt-weekly', name: 'Weekly Mega' },
    ])
    expect(filterLotteryDrawOptions(options, '20')).toEqual([{ id: 20, code: 'lt-weekly', name: 'Weekly Mega' }])
  })

  it('filters lottery draws only after a filter is active', () => {
    const draws = [
      makeDraw({ id: 1, templateName: 'Daily Jackpot', status: 'COMPLETED', drawAt: '2024-01-10T00:00:00Z' }),
      makeDraw({ id: 2, templateName: 'Daily Jackpot', status: 'SCHEDULED', drawAt: '2024-01-20T00:00:00Z' }),
      makeDraw({ id: 3, templateName: 'Weekly Mega', status: 'CANCELLED', drawAt: '2024-01-25T00:00:00Z' }),
    ]
    const emptyFilters = { templateName: '', status: '', dateRange: { start: '', end: '' } }

    expect(hasLotteryDrawFilters(emptyFilters)).toBe(false)
    expect(filterLotteryDraws(draws, emptyFilters)).toEqual([])
    expect(
      filterLotteryDraws(draws, {
        templateName: 'Daily Jackpot',
        status: 'upcoming',
        dateRange: { start: '2024-01-15', end: '2024-01-31' },
      }).map((draw) => draw.id),
    ).toEqual([2])
  })

  it('sorts lottery draws newest first', () => {
    const draws = [
      makeDraw({ id: 1, drawAt: '2024-01-01T00:00:00Z' }),
      makeDraw({ id: 2, drawAt: '2024-03-01T00:00:00Z' }),
      makeDraw({ id: 3, drawAt: '2024-02-01T00:00:00Z' }),
    ]

    expect(sortLotteryDrawsNewestFirst(draws).map((draw) => draw.id)).toEqual([2, 3, 1])
  })

  it('builds display rows for lottery draws', () => {
    const drawAt = '2026-05-10T12:00:00Z'

    expect(
      getLotteryDrawRows([
        makeDraw({
          id: 14,
          drawNumber: 7,
          templateId: 20,
          templateName: 'Daily Draw',
          drawAt,
          status: 'COMPLETED',
          totalParticipants: 123,
          winnersCount: 2,
        }),
      ]),
    ).toEqual([
      {
        drawId: 14,
        drawNumber: '#7',
        lotteryId: '20',
        lotteryName: 'Daily Draw',
        drawAt: new Date(drawAt).toLocaleString(),
        status: 'COMPLETED',
        totalParticipants: '123',
        totalWinners: '2',
        rowClassName: 'bg-bo-gray-50/50',
        mutedClassName: 'text-bo-text-muted',
        drawNumberClassName: 'text-bo-text-muted',
        totalWinnersClassName: 'text-bo-text-muted',
      },
    ])
  })
})
