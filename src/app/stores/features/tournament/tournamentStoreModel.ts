import type { StorageValue } from 'zustand/middleware'
import tournamentsData from '@/app/data/tournaments.json'
import type { LeaderboardEntry, Tournament, TournamentState } from '@/app/types/tournament'

export type TournamentSeedRng = () => number

export type PersistedTournamentState = Pick<TournamentState, 'tournaments' | 'activeTournamentCode'>

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = tournamentsData.leaderboard

/**
 * Compute dynamic end date relative to now.
 * Supports placeholder values like "DYNAMIC_21_HOURS" to create realistic timers.
 */
export function computeEndDate(endDate: string, rng: TournamentSeedRng = Math.random, now: Date = new Date()): string {
  if (endDate.startsWith('DYNAMIC_')) {
    const hoursMatch = endDate.match(/DYNAMIC_(\d+)_HOURS/)
    if (hoursMatch?.[1]) {
      const hours = parseInt(hoursMatch[1], 10)
      const end = new Date(now.getTime() + hours * 60 * 60 * 1000)
      const randomMinutes = Math.floor(rng() * 60)
      const randomSeconds = Math.floor(rng() * 60)
      end.setMinutes(end.getMinutes() + randomMinutes)
      end.setSeconds(end.getSeconds() + randomSeconds)
      return end.toISOString()
    }
  }
  return endDate
}

/** Returns seeded tournament state with dynamic timer placeholders resolved. */
export function createInitialTournamentState(): TournamentState {
  return {
    tournaments: loadInitialTournaments(),
    activeTournamentCode: null,
    leaderboard: INITIAL_LEADERBOARD,
  }
}

/** Loads the JSON seed tournaments into the store Map shape. */
export function loadInitialTournaments(): Map<string, Tournament> {
  return createTournamentMap(
    tournamentsData.tournaments.map((tournament) => ({
      ...tournament,
      endDate: computeEndDate(tournament.endDate),
    })) as Tournament[],
  )
}

/** Converts a tournament list into the store's keyed Map representation. */
export function createTournamentMap(tournaments: Tournament[]): Map<string, Tournament> {
  const map = new Map<string, Tournament>()
  for (const tournament of tournaments) {
    map.set(tournament.code, tournament)
  }
  return map
}

/** Serialize Map to array for storage. */
export function serializeTournaments(tournaments: Map<string, Tournament>): Tournament[] {
  return Array.from(tournaments.values())
}

/** Deserialize array back to Map. */
export function deserializeTournaments(tournaments: unknown): Map<string, Tournament> {
  const map = new Map<string, Tournament>()
  if (!Array.isArray(tournaments)) {
    return map
  }

  for (const tournament of tournaments) {
    if (isTournament(tournament)) {
      map.set(tournament.code, tournament)
    }
  }
  return map
}

/** Restores the persisted Zustand value and converts stored tournament arrays back to Maps. */
export function parsePersistedTournamentValue(rawValue: string | null): StorageValue<PersistedTournamentState> | null {
  if (!rawValue) return null

  try {
    const parsed: unknown = JSON.parse(rawValue)
    if (isRecord(parsed) && isRecord(parsed.state) && 'tournaments' in parsed.state) {
      parsed.state.tournaments = deserializeTournaments(parsed.state.tournaments)
    }
    return parsed as StorageValue<PersistedTournamentState>
  } catch {
    return null
  }
}

/** Converts the persisted Zustand value into JSON while preserving Map-backed tournament state. */
export function stringifyPersistedTournamentValue(value: StorageValue<PersistedTournamentState>): string {
  return JSON.stringify({
    ...value,
    state: {
      ...value.state,
      tournaments: serializeTournaments(value.state.tournaments),
    },
  })
}

/** Builds the state patch for joining a tournament. */
export function joinTournamentTransition(
  state: TournamentState,
  code: string,
): Pick<TournamentState, 'tournaments' | 'activeTournamentCode'> | null {
  const tournament = state.tournaments.get(code)
  if (!tournament || tournament.joined) return null

  const updated = new Map(state.tournaments)
  updated.set(code, {
    ...tournament,
    joined: true,
    totalJoins: tournament.totalJoins + 1,
    currentPlace: tournament.totalJoins + 1,
    currentScore: 0,
  })

  return { tournaments: updated, activeTournamentCode: code }
}

/** Builds the state patch for scoring an active tournament spin. */
export function recordSpinTransition(
  state: TournamentState,
  bet: number,
  win: number,
): Pick<TournamentState, 'tournaments'> | null {
  if (!Number.isFinite(bet) || !Number.isFinite(win) || bet <= 0 || win < 0) return null
  if (!state.activeTournamentCode) return null

  const tournament = state.tournaments.get(state.activeTournamentCode)
  if (!tournament || !tournament.joined || tournament.status !== 'RUNNING') return null
  if (bet < tournament.config.minBetAmount) return null

  return scoreTournament(state.tournaments, state.leaderboard, state.activeTournamentCode, calculateSpinScore(bet, win))
}

/** Builds the state patch for manually adding tournament points. */
export function addScoreTransition(
  state: TournamentState,
  code: string,
  points: number,
): Pick<TournamentState, 'tournaments'> | null {
  if (!Number.isFinite(points) || points <= 0) return null

  const tournament = state.tournaments.get(code)
  if (!tournament || !tournament.joined) return null

  return scoreTournament(state.tournaments, state.leaderboard, code, points)
}

/** Builds the state patch for ending a tournament and clearing it if active. */
export function endTournamentTransition(
  state: TournamentState,
  code: string,
): Pick<TournamentState, 'tournaments' | 'activeTournamentCode'> | null {
  const tournament = state.tournaments.get(code)
  if (!tournament) return null

  const updated = new Map(state.tournaments)
  updated.set(code, {
    ...tournament,
    status: 'ENDED',
  })

  return {
    tournaments: updated,
    activeTournamentCode: state.activeTournamentCode === code ? null : state.activeTournamentCode,
  }
}

/** Calculates the current user's spin score using the mock scoring contract. */
export function calculateSpinScore(bet: number, win: number): number {
  return Math.round(bet * 10) + Math.round(win * 5)
}

/** Calculates a player's place from leaderboard scores and participant count. */
export function calculateTournamentPlace(score: number, leaderboard: LeaderboardEntry[], totalJoins: number): number {
  const entriesAhead = leaderboard.filter((entry) => entry.score > score).length
  return Math.min(entriesAhead + 1, totalJoins)
}

function scoreTournament(
  tournaments: Map<string, Tournament>,
  leaderboard: LeaderboardEntry[],
  code: string,
  points: number,
): Pick<TournamentState, 'tournaments'> | null {
  const tournament = tournaments.get(code)
  if (!tournament) return null

  const currentScore = tournament.currentScore + points
  const currentPlace = calculateTournamentPlace(currentScore, leaderboard, tournament.totalJoins)
  const updated = new Map(tournaments)
  updated.set(code, {
    ...tournament,
    currentScore,
    currentPlace,
  })

  return { tournaments: updated }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isTournament(value: unknown): value is Tournament {
  return isRecord(value) && typeof value.code === 'string'
}
