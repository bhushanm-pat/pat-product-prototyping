import type { BrandId } from '@/app/brands'
import {
  getStageBots,
  SERIES_LADDER_TABLE,
  SERIES_PARTICIPANT_PRIZE,
  seriesPointsFor,
  STAGE_PRIZE_TABLE,
} from '@/app/data/prototypes/styleSeries'
import type { StyleSeriesBrandState } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { PREDEFINED_AVATAR_SETS } from '@/app/data/userAvatarPresets'

const BOT_AVATAR_POOL = PREDEFINED_AVATAR_SETS.flatMap((set) => set.options)

export interface StyleSeriesPrizeTableColumn {
  key: string
  label: string
}

export interface StyleSeriesPrizeTableRow {
  id: string
  cells: Record<string, string>
}

export const STYLE_SERIES_STAGE_PRIZE_COLUMNS: StyleSeriesPrizeTableColumn[] = [
  { key: 'place', label: 'Place' },
  { key: 'gc', label: 'Gold Coins' },
  { key: 'pack', label: 'Pack' },
  { key: 'seriesPoints', label: 'Series pts' },
]

export const STYLE_SERIES_LADDER_PRIZE_COLUMNS: StyleSeriesPrizeTableColumn[] = [
  { key: 'finish', label: 'Finish' },
  { key: 'gc', label: 'Gold Coins' },
  { key: 'pack', label: 'Pack' },
  { key: 'freeSc', label: 'Free SC' },
]

export interface StyleSeriesStageRow {
  name: string
  points: number
  you: boolean
}

/**
 * Deterministic preset avatar per bot name.
 */
export function botAvatarSrc(name: string): string {
  let hash = 2166136261
  for (let i = 0; i < name.length; i++) {
    hash ^= name.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return BOT_AVATAR_POOL[(hash >>> 0) % BOT_AVATAR_POOL.length]?.src ?? ''
}

/**
 * Formats a nullable pack slug for prize tables.
 */
export function packLabel(pack: string | null): string {
  if (pack === null) return '—'
  return `${pack.charAt(0).toUpperCase()}${pack.slice(1)} pack`
}

function goldCoinsLabel(gc: number): string {
  return `${gc.toLocaleString()} GC`
}

function freeScLabel(sc: number): string {
  return sc > 0 ? `${String(sc)} SC` : '—'
}

/**
 * Formats a single rank or inclusive rank range.
 */
export function rankRange(from: number, to: number): string {
  return from === to ? `#${String(from)}` : `#${String(from)}–${String(to)}`
}

/**
 * Returns rows for today's stage prize disclosure table.
 */
export function getStyleSeriesStagePrizeRows(): StyleSeriesPrizeTableRow[] {
  return [
    ...STAGE_PRIZE_TABLE.map((row) => ({
      id: `stage-${String(row.from)}-${String(row.to)}`,
      cells: {
        place: rankRange(row.from, row.to),
        gc: goldCoinsLabel(row.prize.gc),
        pack: packLabel(row.prize.pack),
        seriesPoints: String(seriesPointsFor(row.from)),
      },
    })),
    {
      id: 'stage-entered',
      cells: {
        place: 'Entered',
        gc: '—',
        pack: '—',
        seriesPoints: '20',
      },
    },
  ]
}

/**
 * Returns rows for the weekly series ladder disclosure table.
 */
export function getStyleSeriesLadderPrizeRows(): StyleSeriesPrizeTableRow[] {
  return [
    ...SERIES_LADDER_TABLE.map((row) => ({
      id: `ladder-${String(row.from)}-${String(row.to)}`,
      cells: {
        finish: rankRange(row.from, row.to),
        gc: goldCoinsLabel(row.prize.gc),
        pack: packLabel(row.prize.pack),
        freeSc: freeScLabel(row.prize.sc),
      },
    })),
    {
      id: 'ladder-participant',
      cells: {
        finish: 'Played ≥1 day',
        gc: goldCoinsLabel(SERIES_PARTICIPANT_PRIZE.gc),
        pack: packLabel(SERIES_PARTICIPANT_PRIZE.pack),
        freeSc: freeScLabel(SERIES_PARTICIPANT_PRIZE.sc),
      },
    },
  ]
}

/**
 * Returns today's stage leaderboard rows with the player included and sorted by points.
 */
export function getStyleSeriesStageRows(
  brandId: BrandId,
  weekKey: string,
  todayDayIndex: number,
  todayPoints: number,
): StyleSeriesStageRow[] {
  return [
    ...getStageBots(brandId, weekKey).map((bot) => ({
      name: bot.name,
      points: bot.stageScores[todayDayIndex] ?? 0,
      you: false,
    })),
    { name: 'You', points: todayPoints, you: true },
  ].sort((a, b) => b.points - a.points)
}

/**
 * Formats the best-three score equation, or null before any scoring day exists.
 */
export function getBestThreeSummary(bestThree: readonly number[], seriesScore: number): string | null {
  return bestThree.length > 0
    ? `Best 3: ${bestThree.map((points) => points.toLocaleString()).join(' + ')} = ${seriesScore.toLocaleString()}`
    : null
}

/**
 * Explains whether today's projected placement would improve the best-three score.
 */
export function getProjectedBestThreePreview(
  status: StyleSeriesBrandState['status'],
  todayPlacement: number | null,
  bestThree: readonly number[],
): string | null {
  const projected = status === 'joined' && todayPlacement !== null ? seriesPointsFor(todayPlacement) : 0
  const weakest = bestThree.length === 3 ? Math.min(...bestThree) : null

  if (projected <= 0) return null
  if (weakest === null) return `Today would fill a slot (+${String(projected)} series pts)`
  if (projected > weakest) return `Today is beating your weakest day (+${String(projected)} vs +${String(weakest)})`
  return null
}
