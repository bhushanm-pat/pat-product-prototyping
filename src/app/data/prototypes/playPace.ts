import type { BrandId } from '@/app/brands'
import { PROTOTYPE_TARGET_BRANDS } from '@/app/data/prototypes/targetBrands'
import { formatCurrency } from '@/app/utils/formatUtils'

const PLAY_PACE_SUPPORTED_BRANDS: ReadonlySet<BrandId> = PROTOTYPE_TARGET_BRANDS

export interface PlayPaceWalletSnapshot {
  gc: number
  sc: number
}

export interface PlayPaceBrandState {
  startedAt: number
  lastSeenAt: number
  lastPathname: string | null
  routeCount: number
  gameCodes: string[]
  walletBaseline: PlayPaceWalletSnapshot | null
  walletCurrent: PlayPaceWalletSnapshot | null
}

export interface PlayPaceStat {
  label: string
  value: string
}

/** Returns whether a brand should render the Play Pace prototype. */
export function isPlayPaceSupportedBrand(brandId: BrandId): boolean {
  return PLAY_PACE_SUPPORTED_BRANDS.has(brandId)
}

function clampDuration(startedAt: number, nowMs: number): number {
  if (!Number.isFinite(startedAt) || !Number.isFinite(nowMs)) return 0
  return Math.max(0, nowMs - startedAt)
}

/** Formats elapsed current-visit time without implying account-session precision. */
export function formatPlayPaceElapsed(startedAt: number, nowMs: number): string {
  const totalMinutes = Math.floor(clampDuration(startedAt, nowMs) / 60_000)
  if (totalMinutes < 1) return '<1m'

  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours === 0) return `${String(minutes)}m`
  if (minutes === 0) return `${String(hours)}h`
  return `${String(hours)}h ${String(minutes)}m`
}

function roundSC(value: number): number {
  if (value === 0) return 0
  return (Math.sign(value) * Math.round(Math.abs(value) * 100)) / 100
}

function roundGC(value: number): number {
  return Math.round(value)
}

/** Formats signed GC/SC movement from live wallet observations. */
export function formatPlayPaceDelta(value: number, currency: 'GC' | 'SC'): string {
  const rounded = currency === 'SC' ? roundSC(value) : roundGC(value)
  if (rounded === 0) return formatCurrency(0, currency)

  const sign = rounded > 0 ? '+' : '-'
  return `${sign}${formatCurrency(Math.abs(rounded), currency)}`
}

/** Calculates GC/SC movement from current-visit baseline to current wallet. */
export function getPlayPaceDeltas(state: PlayPaceBrandState | null): PlayPaceWalletSnapshot {
  if (!state?.walletBaseline || !state.walletCurrent) return { gc: 0, sc: 0 }

  return {
    gc: state.walletCurrent.gc - state.walletBaseline.gc,
    sc: state.walletCurrent.sc - state.walletBaseline.sc,
  }
}

/** Builds compact display stats for the current-visit card. */
export function getPlayPaceStats(state: PlayPaceBrandState | null, nowMs: number): PlayPaceStat[] {
  const deltas = getPlayPaceDeltas(state)

  return [
    {
      label: 'Visit',
      value: state ? formatPlayPaceElapsed(state.startedAt, nowMs) : '<1m',
    },
    {
      label: 'Games',
      value: String(state?.gameCodes.length ?? 0),
    },
    {
      label: 'GC change',
      value: formatPlayPaceDelta(deltas.gc, 'GC'),
    },
    {
      label: 'SC change',
      value: formatPlayPaceDelta(deltas.sc, 'SC'),
    },
  ]
}

/** Extracts a game code from a game route pathname. */
export function getGameCodeFromPathname(pathname: string): string | null {
  const match = pathname.match(/^\/game\/([^/?#]+)/)
  if (!match?.[1]) return null

  try {
    return decodeURIComponent(match[1])
  } catch {
    return match[1]
  }
}
