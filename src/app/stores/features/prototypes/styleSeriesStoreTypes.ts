import type { BrandId } from '@/app/brands'
import type { StyleSeriesSeriesOutcome, StyleSeriesStageResult } from '@/app/data/prototypes/styleSeries'

/** Player relationship with the current series week. */
export type StyleSeriesStatus = 'invited' | 'joined' | 'declined'

/** Per-brand series state for one series week. */
export interface StyleSeriesBrandState {
  weekKey: string
  /** Mock qualification flag (cadence-based in production; default true so the prototype is demo-visible). */
  qualified: boolean
  status: StyleSeriesStatus
  /** Live points for the in-progress stage day. */
  todayPoints: number
  /** Day index the live points belong to (rollover detection). */
  todayDayIndex: number
  /** Banked stage results, ascending dayIndex. */
  results: StyleSeriesStageResult[]
  /** Monotonic settlement cursor: last banked dayIndex (-1 = none). */
  settledThroughDay: number
  /** Final outcome once the week settles (kept until ceremony seen). */
  seriesOutcome: StyleSeriesSeriesOutcome | null
  /** Banked dayIndexes with unseen ceremony reveals. */
  unseenStageResults: number[]
  /** Whether the final series outcome is still unseen. */
  unseenSeriesOutcome: boolean
}

export interface StyleSeriesState {
  brands: Partial<Record<BrandId, StyleSeriesBrandState>>
  /** Demo/e2e clock shift in ms; shifts the WHOLE effective clock. */
  dayOffsetMs: number
  dialogOpen: boolean
  dialogView: 'week' | 'stage' | 'ladder'
  ceremonyOpen: boolean
  /** Game code the player is currently on (set by GamePage). */
  stageGameCode: string | null
}

export interface StyleSeriesActions {
  join: (brandId: BrandId) => void
  decline: (brandId: BrandId) => void
  rejoin: (brandId: BrandId) => void
  /** Leaves a joined series quietly (results kept; rejoinable all week). */
  leave: (brandId: BrandId) => void
  setStageGame: (gameCode: string | null) => void
  /** Records a settled spin for stage scoring (guards inside). */
  recordSpin: (brandId: BrandId, totalBet: number, winAmount: number) => void
  /** Banks past stages / finalizes the week; safe to call anytime. */
  settleIfNeeded: (brandId: BrandId) => void
  openDialog: (view?: StyleSeriesState['dialogView']) => void
  closeDialog: () => void
  openCeremony: () => void
  /** Closes the ceremony and marks all queued reveals as seen. */
  closeCeremony: (brandId: BrandId) => void
  /** Demo/e2e: shift the effective clock. Settlement stays monotonic. */
  setDayOffset: (ms: number) => void
  /** Demo/e2e: toggle mock qualification for a brand. */
  setQualified: (brandId: BrandId, qualified: boolean) => void
  reset: () => void
}

export type StyleSeriesStore = StyleSeriesState & StyleSeriesActions
