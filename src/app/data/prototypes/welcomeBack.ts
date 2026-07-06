/**
 * Welcome Back — data layer
 *
 * Pure helpers for the absence-aware return brief: lapse math, past-tense
 * absence copy, and digest assembly from snapshots of real, datable events
 * (lottery `drawTime`, Style Series state). Non-datable content never makes
 * absence-relative claims (HC-8).
 */

import type { BrandId } from '@/app/brands'
import { SERIES_TROPHY_IMAGE } from '@/app/data/prototypes/styleSeries'
import { isPrototypeTargetBrand } from '@/app/data/prototypes/targetBrands'
import type { StyleSeriesBrandState } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import type { DrawHistoryEntry } from '@/app/types/lottery'

/** Milliseconds in one day. */
export const DAY_MS = 86_400_000

/** Absence (ms) after which a return opens a Welcome Back episode. */
export const LAPSE_THRESHOLD_MS = 3 * DAY_MS

/** Flat return gift — never scales with absence (playbook lapsed-state rule). */
export const RETURN_GIFT_GC = 2_500

/** Maximum digest rows shown in the brief. */
export const MAX_DIGEST_ROWS = 3

const LOTTERY_ICON = '/assets/images/lottery/lottery-icon.webp'

/** One tappable row of the "While you were away" digest. */
export interface WelcomeBackDigestRow {
  id: string
  kind: 'series-results' | 'series-invite' | 'lottery'
  title: string
  detail: string
  emblem: string
}

/** Snapshot inputs for digest assembly (pure — callers read the stores). */
export interface WelcomeBackDigestInput {
  brandId: BrandId
  /** Episode window start (the old lastSeenAt). */
  windowStartMs: number
  /** Episode creation time (absence is frozen here). */
  episodeCreatedMs: number
  drawHistory: DrawHistoryEntry[]
  seriesState: StyleSeriesBrandState | undefined
  seriesSupported: boolean
}

/** Returns whether Welcome Back exists for the active brand. */
export function isWelcomeBackSupported(brandId: BrandId): boolean {
  return isPrototypeTargetBrand(brandId)
}

/** Returns whole days for a frozen absence span (minimum 3 by construction). */
export function absenceDaysFor(windowStartMs: number, episodeCreatedMs: number): number {
  return Math.floor((episodeCreatedMs - windowStartMs) / DAY_MS)
}

/**
 * Past-tense, honest absence greeting (R1: truthful no matter when viewed).
 *
 * @param days - Frozen absence length in whole days.
 * @returns Greeting subline, e.g. "You were away 6 days."
 */
export function formatAbsence(days: number): string {
  if (days >= 21) return `It’s been a while — ${String(days)} days.`
  return `You were away ${String(days)} ${days === 1 ? 'day' : 'days'}.`
}

function lotteryRow(draws: DrawHistoryEntry[]): WelcomeBackDigestRow | null {
  if (draws.length === 0) return null

  const wins = draws.filter((draw) => draw.result.type === 'won')
  const count = draws.length
  const title = count === 1 ? 'A lottery draw settled' : `${String(count)} lottery draws settled`
  const detail =
    wins.length > 0 ? `You won in ${String(wins.length)} of them — check the results.` : 'See how your tickets did.'

  return { id: 'lottery', kind: 'lottery', title, detail, emblem: LOTTERY_ICON }
}

function seriesRow(state: StyleSeriesBrandState | undefined, supported: boolean): WelcomeBackDigestRow | null {
  if (!supported || !state) return null

  // R2: a waiting payoff outranks everything — route straight to the ceremony.
  if (state.unseenStageResults.length > 0 || state.unseenSeriesOutcome) {
    return {
      id: 'series-results',
      kind: 'series-results',
      title: 'Series results are in',
      detail: 'Stages settled while you were away. See your finish.',
      emblem: SERIES_TROPHY_IMAGE,
    }
  }

  if (state.qualified && (state.status === 'invited' || state.status === 'joined')) {
    return {
      id: 'series-invite',
      kind: 'series-invite',
      title: state.status === 'joined' ? 'Your series week is live' : 'You’re invited to this week’s series',
      detail: 'Rotating styles — your best 3 days count.',
      emblem: SERIES_TROPHY_IMAGE,
    }
  }

  return null
}

/**
 * Assembles the digest from real, datable events only (W1/W4).
 * Priority: series > lottery. Empty result means the brief renders its
 * sparse-minimum form (no digest header).
 *
 * @param input - Store snapshots plus the frozen episode window.
 * @returns At most {@link MAX_DIGEST_ROWS} tappable rows.
 */
export function buildDigest(input: WelcomeBackDigestInput): WelcomeBackDigestRow[] {
  const windowDraws = input.drawHistory.filter(
    (draw) => draw.drawTime >= input.windowStartMs && draw.drawTime <= input.episodeCreatedMs,
  )

  const rows: WelcomeBackDigestRow[] = []
  const series = seriesRow(input.seriesState, input.seriesSupported)
  if (series) rows.push(series)
  const lottery = lotteryRow(windowDraws)
  if (lottery) rows.push(lottery)

  return rows.slice(0, MAX_DIGEST_ROWS)
}
