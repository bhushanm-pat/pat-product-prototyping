import { useEffect, useMemo } from 'react'
import type { BrandId } from '@/app/brands'
import {
  computeBestThree,
  computeSeriesRank,
  computeStagePlacement,
  DAY_LABELS,
  getAbsoluteDay,
  getBotSeriesScores,
  getDeckForDay,
  getStageBots,
  getStageEndMs,
  getUtcDayIndex,
  getWeekStartAbsoluteDay,
  isStyleSeriesSupported,
  type StyleSeriesDeck,
  type StyleSeriesStageResult,
} from '@/app/data/prototypes/styleSeries'
import {
  useStyleSeriesActions,
  useStyleSeriesStore,
  type StyleSeriesBrandState,
} from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'

/** One chip of the week strip. */
export interface StyleSeriesWeekDay {
  dayIndex: number
  label: (typeof DAY_LABELS)[number]
  deck: StyleSeriesDeck | null
  /** Banked result for past days; null otherwise. */
  result: StyleSeriesStageResult | null
  isToday: boolean
  isFuture: boolean
}

/** Derived, render-ready view of one brand's series week. */
export interface StyleSeriesView {
  supported: boolean
  state: StyleSeriesBrandState | undefined
  todayDeck: StyleSeriesDeck | null
  /** Human countdown to stage close, e.g. "5h 12m". */
  stageEndsIn: string
  weekDays: StyleSeriesWeekDay[]
  bestThree: number[]
  seriesScore: number
  /** Live ladder rank (≥1 banked result), else null. */
  seriesRank: number | null
  /** Live placement for today's points, else null. */
  todayPlacement: number | null
  unseenCount: number
  hasUnseenSeries: boolean
}

export const STYLE_SERIES_VIEW_TICK_MS = 30_000

/** Applies the Style Series demo clock offset to a real-time snapshot. */
export function getStyleSeriesViewNow(realNowMs: number, dayOffsetMs: number): Date {
  return new Date(realNowMs + dayOffsetMs)
}

/** Formats stage time remaining for compact Style Series surfaces. */
export function formatStyleSeriesCountdown(ms: number): string {
  const clamped = Math.max(0, ms)
  const hours = Math.floor(clamped / 3_600_000)
  const minutes = Math.floor((clamped % 3_600_000) / 60_000)
  if (hours >= 1) return `${String(hours)}h ${String(minutes)}m`
  return `${String(Math.max(1, minutes))}m`
}

/**
 * Derives the render-ready Style Series view for a brand.
 *
 * Settles lazily on mount and keeps a ticking effective-now so countdowns and
 * day boundaries stay honest under the demo clock offset.
 *
 * @param brandId - Active brand.
 * @returns Render-ready series view model.
 */
export function useStyleSeriesView(brandId: BrandId): StyleSeriesView {
  const supported = isStyleSeriesSupported(brandId)
  const state = useStyleSeriesStore((s) => s.brands[brandId])
  const dayOffsetMs = useStyleSeriesStore((s) => s.dayOffsetMs)
  const { settleIfNeeded } = useStyleSeriesActions()
  const { nowMs } = useCurrentTime({ enabled: supported, intervalMs: STYLE_SERIES_VIEW_TICK_MS })
  const effectiveNowMs = nowMs + dayOffsetMs

  useEffect(() => {
    if (!supported) return
    settleIfNeeded(brandId)
  }, [brandId, supported, settleIfNeeded, effectiveNowMs])

  return useMemo(() => {
    const now = getStyleSeriesViewNow(nowMs, dayOffsetMs)

    if (!supported || !state) {
      return {
        supported,
        state,
        todayDeck: null,
        stageEndsIn: '',
        weekDays: [],
        bestThree: [],
        seriesScore: 0,
        seriesRank: null,
        todayPlacement: null,
        unseenCount: 0,
        hasUnseenSeries: false,
      }
    }

    const todayIndex = getUtcDayIndex(now)
    const weekStart = getWeekStartAbsoluteDay(now)
    const todayDeck = getDeckForDay(brandId, getAbsoluteDay(now))
    const bots = getStageBots(brandId, state.weekKey)

    const weekDays: StyleSeriesWeekDay[] = DAY_LABELS.map((label, dayIndex) => ({
      dayIndex,
      label,
      deck: getDeckForDay(brandId, weekStart + dayIndex),
      result: state.results.find((result) => result.dayIndex === dayIndex) ?? null,
      isToday: dayIndex === todayIndex,
      isFuture: dayIndex > todayIndex,
    }))

    const { bestThree, seriesScore } = computeBestThree(state.results)
    const seriesRank =
      bestThree.length > 0 ? computeSeriesRank(seriesScore, getBotSeriesScores(bots, state.settledThroughDay)) : null

    return {
      supported,
      state,
      todayDeck,
      stageEndsIn: formatStyleSeriesCountdown(getStageEndMs(now) - now.getTime()),
      weekDays,
      bestThree,
      seriesScore,
      seriesRank,
      todayPlacement: computeStagePlacement(state.todayPoints, bots, state.todayDayIndex),
      unseenCount: state.unseenStageResults.length,
      hasUnseenSeries: state.unseenSeriesOutcome,
    }
  }, [supported, state, brandId, nowMs, dayOffsetMs])
}
