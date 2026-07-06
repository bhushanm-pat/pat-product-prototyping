import { describe, expect, it } from 'vitest'
import {
  absenceDaysFor,
  buildDigest,
  DAY_MS,
  formatAbsence,
  isWelcomeBackSupported,
  type WelcomeBackDigestInput,
} from '@/app/data/prototypes/welcomeBack'
import type { StyleSeriesBrandState } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import type { DrawHistoryEntry } from '@/app/types/lottery'

const T0 = new Date('2026-06-01T00:00:00Z').getTime()

function draw(drawTime: number, won: boolean): DrawHistoryEntry {
  return {
    periodId: `p-${String(drawTime)}`,
    drawTime,
    prizePool: 10_000,
    scPrizePool: 0,
    freeSpinsPerWinner: 0,
    currency: 'GC',
    userTickets: 5,
    userGoldenTickets: 0,
    result: won
      ? { type: 'won', position: 3, amount: 500, scAmount: 0, freeSpins: 0 }
      : { type: 'lost', ticketsUsed: 5 },
    winners: [],
  }
}

function seriesState(overrides: Partial<StyleSeriesBrandState>): StyleSeriesBrandState {
  return {
    weekKey: '2026-W23',
    qualified: true,
    status: 'invited',
    todayPoints: 0,
    todayDayIndex: 0,
    results: [],
    settledThroughDay: -1,
    seriesOutcome: null,
    unseenStageResults: [],
    unseenSeriesOutcome: false,
    ...overrides,
  }
}

function input(overrides: Partial<WelcomeBackDigestInput>): WelcomeBackDigestInput {
  return {
    brandId: 'megabonanza',
    windowStartMs: T0,
    episodeCreatedMs: T0 + 5 * DAY_MS,
    drawHistory: [],
    seriesState: undefined,
    seriesSupported: true,
    ...overrides,
  }
}

describe('welcomeBack helpers', () => {
  it('supports the four target brands and never playfame', () => {
    expect(isWelcomeBackSupported('playfame')).toBe(false)
    for (const brand of ['ace', 'spindoo', 'jackpota', 'megabonanza'] as const) {
      expect(isWelcomeBackSupported(brand)).toBe(true)
    }
  })

  it('freezes absence days from the episode window', () => {
    expect(absenceDaysFor(T0, T0 + 5 * DAY_MS)).toBe(5)
    expect(absenceDaysFor(T0, T0 + 3 * DAY_MS + 3_600_000)).toBe(3)
  })

  it('formats past-tense absence with a long-gap variant', () => {
    expect(formatAbsence(1)).toBe('You were away 1 day.')
    expect(formatAbsence(6)).toBe('You were away 6 days.')
    expect(formatAbsence(32)).toBe('It’s been a while — 32 days.')
  })
})

describe('buildDigest', () => {
  it('includes only draws inside the frozen absence window', () => {
    const rows = buildDigest(
      input({
        drawHistory: [
          draw(T0 - 1, false), // before window
          draw(T0 + DAY_MS, false),
          draw(T0 + 2 * DAY_MS, true),
          draw(T0 + 6 * DAY_MS, true), // after episode creation
        ],
      }),
    )
    expect(rows).toHaveLength(1)
    expect(rows[0]?.kind).toBe('lottery')
    expect(rows[0]?.title).toBe('2 lottery draws settled')
    expect(rows[0]?.detail).toContain('won in 1')
  })

  it('routes a waiting series payoff above everything (R2)', () => {
    const rows = buildDigest(
      input({
        seriesState: seriesState({ unseenStageResults: [2] }),
        drawHistory: [draw(T0 + DAY_MS, false)],
      }),
    )
    expect(rows[0]?.kind).toBe('series-results')
    expect(rows[1]?.kind).toBe('lottery')
  })

  it('falls back to the series invite when nothing is waiting', () => {
    const rows = buildDigest(input({ seriesState: seriesState({}) }))
    expect(rows.map((row) => [row.kind, row.title])).toEqual([
      ['series-invite', 'You’re invited to this week’s series'],
    ])
  })

  it('omits the series row for unqualified or declined players and unsupported brands', () => {
    expect(buildDigest(input({ seriesState: seriesState({ qualified: false }) }))).toEqual([])
    expect(buildDigest(input({ seriesState: seriesState({ status: 'declined' }) }))).toEqual([])
    expect(buildDigest(input({ seriesState: seriesState({}), seriesSupported: false }))).toEqual([])
  })

  it('returns an empty digest when nothing datable happened (sparse brief)', () => {
    expect(buildDigest(input({}))).toEqual([])
  })
})
