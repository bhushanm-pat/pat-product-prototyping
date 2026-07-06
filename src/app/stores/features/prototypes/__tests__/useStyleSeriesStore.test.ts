import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getDeckForDay, getAbsoluteDay, getStageBots, seriesPrizeFor } from '@/app/data/prototypes/styleSeries'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { useStyleSeriesStore } from '@/app/stores/features/prototypes/useStyleSeriesStore'

/** Monday 10:00 UTC of a fixed ISO week. */
const MONDAY = new Date('2026-06-01T10:00:00Z')

function setNow(date: Date) {
  vi.setSystemTime(date)
}

function eligibleGameCode(day: Date): string {
  const deck = getDeckForDay('jackpota', getAbsoluteDay(day))
  const code = deck?.games[0]?.code
  if (!code) throw new Error('jackpota deck resolved no games')
  return code
}

function brandState(brandId: 'jackpota' | 'ace' = 'jackpota') {
  const state = useStyleSeriesStore.getState().brands[brandId]
  if (!state) throw new Error(`no brand state for ${brandId}`)
  return state
}

function joinAndScore(points: { bet: number; win: number }, day: Date) {
  const store = useStyleSeriesStore.getState()
  store.settleIfNeeded('jackpota')
  store.join('jackpota')
  store.setStageGame(eligibleGameCode(day))
  store.recordSpin('jackpota', points.bet, points.win)
}

describe('useStyleSeriesStore', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    setNow(MONDAY)
    useStyleSeriesStore.getState().reset()
    useWalletStore.getState().reset()
  })

  afterEach(() => {
    useStyleSeriesStore.getState().reset()
    useWalletStore.getState().reset()
    vi.useRealTimers()
  })

  it('initializes a qualified invited state on first settle', () => {
    useStyleSeriesStore.getState().settleIfNeeded('jackpota')
    const state = brandState()
    expect(state.status).toBe('invited')
    expect(state.qualified).toBe(true)
    expect(state.todayDayIndex).toBe(0)
    expect(state.settledThroughDay).toBe(-1)
  })

  it('never creates state for playfame', () => {
    useStyleSeriesStore.getState().settleIfNeeded('playfame')
    expect(Object.keys(useStyleSeriesStore.getState().brands)).toEqual([])
  })

  it('joins, scores eligible spins, and ignores ineligible games and tiny spins', () => {
    joinAndScore({ bet: 2, win: 10 }, MONDAY)
    expect(brandState().todayPoints).toBe(2 * 10 + 10 * 5)

    // Below the minimum spin amount
    useStyleSeriesStore.getState().recordSpin('jackpota', 0.1, 0)
    expect(brandState().todayPoints).toBe(70)

    // Ineligible game
    useStyleSeriesStore.getState().setStageGame('not-a-real-game-code')
    useStyleSeriesStore.getState().recordSpin('jackpota', 2, 0)
    expect(brandState().todayPoints).toBe(70)

    // Not joined → no points
    useStyleSeriesStore.getState().reset()
    useStyleSeriesStore.getState().settleIfNeeded('jackpota')
    useStyleSeriesStore.getState().setStageGame(eligibleGameCode(MONDAY))
    useStyleSeriesStore.getState().recordSpin('jackpota', 2, 0)
    expect(brandState().todayPoints).toBe(0)
  })

  it('ignores invalid spin inputs without corrupting stage points', () => {
    joinAndScore({ bet: 2, win: 0 }, MONDAY)

    useStyleSeriesStore.getState().recordSpin('jackpota', Number.NaN, 10)
    useStyleSeriesStore.getState().recordSpin('jackpota', 2, Number.POSITIVE_INFINITY)
    useStyleSeriesStore.getState().recordSpin('jackpota', 2, -1)

    expect(brandState().todayPoints).toBe(20)
  })

  it('declines and rejoins; decline only from invited', () => {
    useStyleSeriesStore.getState().settleIfNeeded('jackpota')
    useStyleSeriesStore.getState().decline('jackpota')
    expect(brandState().status).toBe('declined')
    useStyleSeriesStore.getState().rejoin('jackpota')
    expect(brandState().status).toBe('joined')
    useStyleSeriesStore.getState().decline('jackpota')
    expect(brandState().status).toBe('joined')
  })

  it('blocks join when not qualified', () => {
    useStyleSeriesStore.getState().settleIfNeeded('jackpota')
    useStyleSeriesStore.getState().setQualified('jackpota', false)
    useStyleSeriesStore.getState().join('jackpota')
    expect(brandState().status).toBe('invited')
  })

  it('banks a played stage on day rollover with prizes credited', () => {
    joinAndScore({ bet: 100_000, win: 0 }, MONDAY) // 1,000,000 points → guaranteed 1st vs bots
    const gcBefore = useWalletStore.getState().gc
    const packQueueBefore = useCardPackStore.getState().queue.length

    setNow(new Date('2026-06-02T10:00:00Z')) // Tuesday
    useStyleSeriesStore.getState().settleIfNeeded('jackpota')

    const state = brandState()
    expect(state.settledThroughDay).toBe(0)
    expect(state.results).toHaveLength(1)
    expect(state.results[0]?.placement).toBe(1)
    expect(state.results[0]?.seriesPoints).toBe(100)
    expect(state.results[0]?.prizeGC).toBe(5000)
    expect(state.results[0]?.prizePack).toBe('basic')
    expect(state.unseenStageResults).toEqual([0])
    expect(state.todayPoints).toBe(0)
    expect(state.todayDayIndex).toBe(1)
    expect(useWalletStore.getState().gc).toBe(gcBefore + 5000)
    expect(useCardPackStore.getState().queue.length).toBe(packQueueBefore + 1)
  })

  it('banks zero-point days silently (no ceremony queue, no prizes)', () => {
    useStyleSeriesStore.getState().settleIfNeeded('jackpota')
    useStyleSeriesStore.getState().join('jackpota')
    const gcBefore = useWalletStore.getState().gc

    setNow(new Date('2026-06-04T10:00:00Z')) // Thursday: Mon-Wed unplayed
    useStyleSeriesStore.getState().settleIfNeeded('jackpota')

    const state = brandState()
    expect(state.settledThroughDay).toBe(2)
    expect(state.results).toHaveLength(3)
    expect(state.unseenStageResults).toEqual([])
    expect(state.results.every((r) => r.placement === null && r.seriesPoints === 0)).toBe(true)
    expect(useWalletStore.getState().gc).toBe(gcBefore)
  })

  it('keeps the settlement cursor monotonic when the clock moves backward', () => {
    joinAndScore({ bet: 100_000, win: 0 }, MONDAY)
    setNow(new Date('2026-06-03T10:00:00Z')) // Wednesday
    useStyleSeriesStore.getState().settleIfNeeded('jackpota')
    expect(brandState().settledThroughDay).toBe(1)

    setNow(MONDAY) // demo clock regress
    useStyleSeriesStore.getState().settleIfNeeded('jackpota')
    expect(brandState().settledThroughDay).toBe(1)
    expect(brandState().results).toHaveLength(2)
  })

  it('finalizes the week into a series outcome with ladder prizes', () => {
    joinAndScore({ bet: 100_000, win: 0 }, MONDAY)
    const gcBefore = useWalletStore.getState().gc
    const scBefore = useWalletStore.getState().sc

    setNow(new Date('2026-06-08T10:00:00Z')) // next Monday
    useStyleSeriesStore.getState().settleIfNeeded('jackpota')

    const state = brandState()
    expect(state.settledThroughDay).toBe(6)
    expect(state.results).toHaveLength(7)
    expect(state.unseenSeriesOutcome).toBe(true)
    // One 1st place (100) is the only counted result.
    expect(state.seriesOutcome?.bestThree).toEqual([100])
    expect(state.seriesOutcome?.seriesScore).toBe(100)

    const rank = state.seriesOutcome?.rank ?? 0
    const prize = seriesPrizeFor(rank, true)
    expect(state.seriesOutcome?.prizeGC).toBe(prize.gc)
    expect(state.seriesOutcome?.prizeSC).toBe(prize.sc)
    // Stage prize (5000 GC, day 0) + series prize credited.
    expect(useWalletStore.getState().gc).toBe(gcBefore + 5000 + prize.gc)
    expect(useWalletStore.getState().sc).toBe(scBefore + prize.sc)
  })

  it('rolls into a fresh invited week after the final ceremony is seen', () => {
    joinAndScore({ bet: 100_000, win: 0 }, MONDAY)
    setNow(new Date('2026-06-09T10:00:00Z')) // Tuesday of next week
    useStyleSeriesStore.getState().settleIfNeeded('jackpota')
    expect(brandState().unseenSeriesOutcome).toBe(true)

    useStyleSeriesStore.getState().closeCeremony('jackpota')
    const state = brandState()
    expect(state.status).toBe('invited')
    expect(state.results).toEqual([])
    expect(state.seriesOutcome).toBeNull()
    expect(state.weekKey).toBe('2026-W24')
    expect(state.todayDayIndex).toBe(1)
  })

  it('archives an unplayed ended week silently into a fresh invite', () => {
    useStyleSeriesStore.getState().settleIfNeeded('jackpota')
    useStyleSeriesStore.getState().join('jackpota')

    setNow(new Date('2026-06-10T10:00:00Z')) // Wednesday next week, zero results
    useStyleSeriesStore.getState().settleIfNeeded('jackpota')

    const state = brandState()
    expect(state.weekKey).toBe('2026-W24')
    expect(state.status).toBe('invited')
    expect(state.seriesOutcome).toBeNull()
    expect(state.unseenSeriesOutcome).toBe(false)
  })

  it('isolates state per brand', () => {
    joinAndScore({ bet: 2, win: 0 }, MONDAY)
    useStyleSeriesStore.getState().settleIfNeeded('ace')
    expect(brandState('ace').status).toBe('invited')
    expect(brandState('ace').todayPoints).toBe(0)
    expect(brandState('jackpota').todayPoints).toBe(20)
  })

  it('marks stage ceremonies seen without touching banked results', () => {
    joinAndScore({ bet: 100_000, win: 0 }, MONDAY)
    setNow(new Date('2026-06-02T10:00:00Z'))
    useStyleSeriesStore.getState().settleIfNeeded('jackpota')
    expect(brandState().unseenStageResults).toEqual([0])

    useStyleSeriesStore.getState().closeCeremony('jackpota')
    expect(brandState().unseenStageResults).toEqual([])
    expect(brandState().results).toHaveLength(1)
  })

  it('uses deterministic bots so placements are reproducible', () => {
    const bots = getStageBots('jackpota', '2026-W23')
    expect(bots).toEqual(getStageBots('jackpota', '2026-W23'))
  })
})
