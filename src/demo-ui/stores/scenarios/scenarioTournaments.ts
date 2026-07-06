import { useTournamentStore } from '@/app/stores/features/useTournamentStore'
import type { Tournament, TournamentConfig, TournamentPrize } from '@/app/types/tournament'
import type { TournamentSnapshot } from '@/demo-ui/types/scenario'

import {
  isNonBlankString,
  isNonNegativeFiniteNumber,
  isNonNegativeSafeInteger,
  isRecord,
} from './scenarioSnapshotGuards'

const TOURNAMENT_STATUS_VALUES = new Set(['RUNNING', 'UPCOMING', 'ENDED'])
const TOURNAMENT_CURRENCY_VALUES = new Set(['SC', 'GC'])

function parseTournamentStatus(value: unknown): Tournament['status'] | null {
  return typeof value === 'string' && TOURNAMENT_STATUS_VALUES.has(value) ? (value as Tournament['status']) : null
}

function parseTournamentCurrency(value: unknown): TournamentConfig['currency'] | null {
  return typeof value === 'string' && TOURNAMENT_CURRENCY_VALUES.has(value)
    ? (value as TournamentConfig['currency'])
    : null
}

function normalizeNullablePlace(value: unknown): number | null {
  return isNonNegativeSafeInteger(value) ? value : null
}

function normalizeTournamentConfig(config: unknown): TournamentConfig | null {
  if (!isRecord(config)) return null
  const currency = parseTournamentCurrency(config.currency)
  if (!isNonNegativeFiniteNumber(config.minBetAmount)) return null
  if (config.maxAmountOfRounds !== null && !isNonNegativeSafeInteger(config.maxAmountOfRounds)) return null
  if (currency === null) return null

  return {
    currency,
    maxAmountOfRounds: config.maxAmountOfRounds,
    minBetAmount: config.minBetAmount,
  }
}

function normalizeTournamentPrize(prize: unknown): TournamentPrize | null {
  if (!isRecord(prize)) return null
  if (!isNonNegativeSafeInteger(prize.startPosition)) return null
  if (!isNonNegativeSafeInteger(prize.endPosition)) return null
  if (!isNonNegativeFiniteNumber(prize.scAmount)) return null
  if (!isNonNegativeFiniteNumber(prize.gcAmount)) return null

  return {
    endPosition: prize.endPosition,
    gcAmount: prize.gcAmount,
    scAmount: prize.scAmount,
    startPosition: prize.startPosition,
  }
}

function normalizePrizePool(prizePool: unknown): Tournament['prizePool'] | null {
  if (!isRecord(prizePool)) return null
  if (!isNonNegativeFiniteNumber(prizePool.sc)) return null
  if (!isNonNegativeFiniteNumber(prizePool.gc)) return null
  if (!isNonNegativeFiniteNumber(prizePool.freeSpins)) return null

  return {
    freeSpins: prizePool.freeSpins,
    gc: prizePool.gc,
    sc: prizePool.sc,
  }
}

function normalizeStringArray(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null
  if (!value.every(isNonBlankString)) return null
  return [...value]
}

type TournamentScalars = Pick<
  Tournament,
  'code' | 'currentScore' | 'endDate' | 'icon' | 'joined' | 'startDate' | 'title' | 'totalJoins'
>

function normalizeTournamentScalars(value: Record<string, unknown>): TournamentScalars | null {
  const { code, title, icon, startDate, endDate, joined, totalJoins, currentScore } = value
  if (
    !isNonBlankString(code) ||
    !isNonBlankString(title) ||
    !isNonBlankString(icon) ||
    !isNonBlankString(startDate) ||
    !isNonBlankString(endDate)
  ) {
    return null
  }
  if (
    typeof joined !== 'boolean' ||
    !isNonNegativeSafeInteger(totalJoins) ||
    !isNonNegativeFiniteNumber(currentScore)
  ) {
    return null
  }

  return { code, currentScore, endDate, icon, joined, startDate, title, totalJoins }
}

function normalizeTournament(value: unknown): Tournament | null {
  if (!isRecord(value)) return null
  const scalars = normalizeTournamentScalars(value)
  if (scalars === null) return null

  const status = parseTournamentStatus(value.status)
  if (status === null) return null

  const config = normalizeTournamentConfig(value.config)
  if (!Array.isArray(value.prizes)) return null
  const normalizedPrizes = value.prizes.map(normalizeTournamentPrize)
  const prizePool = normalizePrizePool(value.prizePool)
  const eligibleGameCodes = normalizeStringArray(value.eligibleGameCodes)
  if (
    config === null ||
    normalizedPrizes.some((prize) => prize === null) ||
    prizePool === null ||
    eligibleGameCodes === null
  ) {
    return null
  }
  const prizes = normalizedPrizes.filter((prize): prize is TournamentPrize => prize !== null)

  return {
    code: scalars.code,
    config,
    currentPlace: normalizeNullablePlace(value.currentPlace),
    currentScore: scalars.currentScore,
    eligibleGameCodes,
    endDate: scalars.endDate,
    icon: scalars.icon,
    joined: scalars.joined,
    prizePool,
    prizes,
    startDate: scalars.startDate,
    status,
    title: scalars.title,
    totalJoins: scalars.totalJoins,
  }
}

function normalizeTournaments(value: unknown): Tournament[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((tournament) => {
    const normalizedTournament = normalizeTournament(tournament)
    return normalizedTournament === null ? [] : [normalizedTournament]
  })
}

function normalizeActiveTournamentCode(value: unknown, tournaments: readonly Tournament[]): string | null {
  if (!isNonBlankString(value)) return null
  return tournaments.some((tournament) => tournament.code === value) ? value : null
}

/** Extracts the current Tournament simulator state for reusable scenario setups. */
export function extractTournamentSnapshot(): TournamentSnapshot {
  const state = useTournamentStore.getState()

  return {
    activeTournamentCode: state.activeTournamentCode,
    tournaments: structuredClone(Array.from(state.tournaments.values())),
  }
}

/** Normalizes imported or legacy Tournament simulator state. */
export function normalizeTournamentSnapshot(snapshot: unknown): TournamentSnapshot | undefined {
  if (snapshot === undefined) return undefined
  if (!isRecord(snapshot)) {
    return {
      activeTournamentCode: null,
      tournaments: [],
    }
  }

  const tournaments = normalizeTournaments(snapshot.tournaments)
  return {
    activeTournamentCode: normalizeActiveTournamentCode(snapshot.activeTournamentCode, tournaments),
    tournaments,
  }
}

/** Restores Tournament simulator state into the app store. */
export function restoreTournamentSnapshot(snapshot: TournamentSnapshot): void {
  useTournamentStore.setState({
    activeTournamentCode: snapshot.activeTournamentCode,
    tournaments: new Map(snapshot.tournaments.map((tournament) => [tournament.code, tournament])),
  })
}

/** Returns true when an imported Tournament simulator snapshot is well-formed. */
export function isValidTournamentSnapshot(snapshot: unknown): boolean {
  if (!isRecord(snapshot)) return false
  if (snapshot.activeTournamentCode !== null && !isNonBlankString(snapshot.activeTournamentCode)) return false
  if (!Array.isArray(snapshot.tournaments)) return false

  const tournaments = normalizeTournaments(snapshot.tournaments)
  if (tournaments.length !== snapshot.tournaments.length) return false
  return normalizeActiveTournamentCode(snapshot.activeTournamentCode, tournaments) === snapshot.activeTournamentCode
}
