import type { BrandId } from '@/app/brands'
import {
  computeBestThree,
  computeSeriesRank,
  computeStagePlacement,
  getAbsoluteDay,
  getBotSeriesScores,
  getDeckForDay,
  getStageBots,
  getUtcDayIndex,
  getWeekKey,
  getWeekStartAbsoluteDay,
  seriesPointsFor,
  seriesPrizeFor,
  stagePrizeFor,
  type StyleSeriesStageResult,
} from '@/app/data/prototypes/styleSeries'
import type { StyleSeriesBrandState } from './styleSeriesStoreTypes'

/** Returns the effective now under the demo clock shift. */
export function getStyleSeriesNow(dayOffsetMs: number): Date {
  return new Date(Date.now() + dayOffsetMs)
}

/** Create the default per-brand state for a fresh Style Series week. */
export function freshBrandState(now: Date, qualified: boolean): StyleSeriesBrandState {
  return {
    weekKey: getWeekKey(now),
    qualified,
    status: 'invited',
    todayPoints: 0,
    todayDayIndex: getUtcDayIndex(now),
    results: [],
    settledThroughDay: -1,
    seriesOutcome: null,
    unseenStageResults: [],
    unseenSeriesOutcome: false,
  }
}

/** Settlement result plus side effects the store must apply. */
export interface SettlementOutcome {
  state: StyleSeriesBrandState
  creditGC: number
  creditSC: number
  packs: Array<NonNullable<StyleSeriesStageResult['prizePack']>>
}

interface BankingDelta {
  results: StyleSeriesStageResult[]
  unseenStageResults: number[]
  todayPoints: number
  todayDayIndex: number
  settledThroughDay: number
  creditGC: number
  packs: SettlementOutcome['packs']
}

interface SeriesFinalization {
  seriesOutcome: NonNullable<StyleSeriesBrandState['seriesOutcome']>
  creditGC: number
  creditSC: number
  pack: SettlementOutcome['packs'][number] | null
}

/** Pure settlement for one brand/week, returning next state plus prize credits. */
export function settleBrand(brandId: BrandId, state: StyleSeriesBrandState, now: Date): SettlementOutcome {
  const currentWeekKey = getWeekKey(now)
  const sameWeek = currentWeekKey === state.weekKey

  if (state.status !== 'joined') {
    if (sameWeek) return { state, creditGC: 0, creditSC: 0, packs: [] }
    return settleUnjoined(state, now, currentWeekKey)
  }

  const bots = getStageBots(brandId, state.weekKey)
  const anchor = sameWeek ? now : weekKeyAnchor(state.weekKey)
  const bankThroughDay = sameWeek ? getUtcDayIndex(now) - 1 : 6
  const delta = bankPastStages(brandId, state, bots, getWeekStartAbsoluteDay(anchor), bankThroughDay)
  rollLiveDay(delta, sameWeek, now)

  const close = closeWeekIfOver(state, delta, bots, sameWeek)
  if (close === 'silent-reset') {
    return { state: freshBrandState(now, state.qualified), creditGC: delta.creditGC, creditSC: 0, packs: delta.packs }
  }

  let seriesOutcome = state.seriesOutcome
  let unseenSeriesOutcome = state.unseenSeriesOutcome
  let creditSC = 0
  if (close !== null) {
    seriesOutcome = close.seriesOutcome
    unseenSeriesOutcome = true
    creditSC = close.creditSC
  }

  if (!settlementChanged(state, delta, seriesOutcome, unseenSeriesOutcome)) {
    return { state, creditGC: delta.creditGC, creditSC, packs: delta.packs }
  }

  return {
    state: {
      ...state,
      todayPoints: delta.todayPoints,
      todayDayIndex: delta.todayDayIndex,
      results: delta.results,
      settledThroughDay: delta.settledThroughDay,
      seriesOutcome,
      unseenStageResults: delta.unseenStageResults,
      unseenSeriesOutcome,
    },
    creditGC: delta.creditGC,
    creditSC,
    packs: delta.packs,
  }
}

/** Parses "2026-W23" into a comparable number (2026*100 + 23). */
function weekOrdinal(weekKey: string): number {
  const [year, week] = weekKey.split('-W')
  return Number(year) * 100 + Number(week)
}

/** Handles weeks that were never joined: keep, or archive into a fresh invite. */
function settleUnjoined(state: StyleSeriesBrandState, now: Date, currentWeekKey: string): SettlementOutcome {
  const ended = weekOrdinal(currentWeekKey) > weekOrdinal(state.weekKey)
  if (ended && !state.unseenSeriesOutcome) {
    return { state: freshBrandState(now, state.qualified), creditGC: 0, creditSC: 0, packs: [] }
  }
  return { state, creditGC: 0, creditSC: 0, packs: [] }
}

/** Banks every unsettled past stage of the stored week into a mutable delta. */
function bankPastStages(
  brandId: BrandId,
  state: StyleSeriesBrandState,
  bots: ReturnType<typeof getStageBots>,
  weekStartDay: number,
  bankThroughDay: number,
): BankingDelta {
  const delta: BankingDelta = {
    results: [...state.results],
    unseenStageResults: [...state.unseenStageResults],
    todayPoints: state.todayPoints,
    todayDayIndex: state.todayDayIndex,
    settledThroughDay: state.settledThroughDay,
    creditGC: 0,
    packs: [],
  }

  for (let day = state.settledThroughDay + 1; day <= Math.min(bankThroughDay, 6); day++) {
    const points = day === delta.todayDayIndex ? delta.todayPoints : 0
    const placement = computeStagePlacement(points, bots, day)
    const prize = stagePrizeFor(placement)
    delta.results.push({
      dayIndex: day,
      deckId: getDeckForDay(brandId, weekStartDay + day)?.id ?? 'fast-spins',
      points,
      placement,
      seriesPoints: seriesPointsFor(placement),
      prizeGC: prize.gc,
      prizePack: prize.pack,
    })
    delta.settledThroughDay = day

    if (points > 0) {
      delta.unseenStageResults.push(day)
      delta.creditGC += prize.gc
      if (prize.pack) delta.packs.push(prize.pack)
    }
    if (day === delta.todayDayIndex) delta.todayPoints = 0
  }

  return delta
}

/** Finalizes a fully banked week; null when nothing was played. */
function finalizeSeries(
  bots: ReturnType<typeof getStageBots>,
  results: StyleSeriesStageResult[],
): SeriesFinalization | null {
  const { bestThree, seriesScore } = computeBestThree(results)
  if (bestThree.length === 0) return null

  const rank = computeSeriesRank(seriesScore, getBotSeriesScores(bots, 6))
  const prize = seriesPrizeFor(rank, true)
  return {
    seriesOutcome: { rank, bestThree, seriesScore, prizeGC: prize.gc, prizePack: prize.pack, prizeSC: prize.sc },
    creditGC: prize.gc,
    creditSC: prize.sc,
    pack: prize.pack,
  }
}

/** Returns whether the delta (plus finalization) changed anything vs `state`. */
function settlementChanged(
  state: StyleSeriesBrandState,
  delta: BankingDelta,
  seriesOutcome: StyleSeriesBrandState['seriesOutcome'],
  unseenSeriesOutcome: boolean,
): boolean {
  return (
    delta.todayPoints !== state.todayPoints ||
    delta.todayDayIndex !== state.todayDayIndex ||
    delta.settledThroughDay !== state.settledThroughDay ||
    seriesOutcome !== state.seriesOutcome ||
    unseenSeriesOutcome !== state.unseenSeriesOutcome
  )
}

/** Moves the live scoring day forward when the calendar day changed. */
function rollLiveDay(delta: BankingDelta, sameWeek: boolean, now: Date): void {
  const liveDay = getUtcDayIndex(now)
  if (sameWeek && liveDay !== delta.todayDayIndex) {
    delta.todayDayIndex = liveDay
    delta.todayPoints = 0
  }
}

function closeWeekIfOver(
  state: StyleSeriesBrandState,
  delta: BankingDelta,
  bots: ReturnType<typeof getStageBots>,
  sameWeek: boolean,
): SeriesFinalization | 'silent-reset' | null {
  if (sameWeek || state.seriesOutcome !== null || delta.settledThroughDay < 6) return null

  const finalization = finalizeSeries(bots, delta.results)
  if (finalization === null) return 'silent-reset'

  delta.creditGC += finalization.creditGC
  if (finalization.pack) delta.packs.push(finalization.pack)
  return finalization
}

/** Returns a Date inside the given ISO week (its Thursday) for anchor math. */
function weekKeyAnchor(weekKey: string): Date {
  const [yearStr, weekStr] = weekKey.split('-W')
  const year = Number(yearStr)
  const week = Number(weekStr)
  const jan4 = new Date(Date.UTC(year, 0, 4))
  const mondayWeek1 = getAbsoluteDay(jan4) - getUtcDayIndex(jan4)
  return new Date((mondayWeek1 + (week - 1) * 7 + 3) * 86_400_000)
}
