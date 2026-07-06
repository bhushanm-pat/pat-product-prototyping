/**
 * Tournament Store
 *
 * Manages tournament state for the mock playground.
 * Handles joining tournaments, recording scores, and leaderboard updates.
 *
 * @example
 * ```tsx
 * import { useTournamentActions, useTournamentData } from '@/app/stores/features/useTournamentStore'
 *
 * const { tournaments, activeTournamentCode } = useTournamentData()
 * const { joinTournament, recordSpin } = useTournamentActions()
 * ```
 */

import { useMemo } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'
import type { LeaderboardEntry, Tournament } from '@/app/types/tournament'
import { createTournamentActions, type TournamentStore } from '@/app/stores/features/tournament/tournamentStoreActions'
import {
  createInitialTournamentState,
  parsePersistedTournamentValue,
  stringifyPersistedTournamentValue,
} from '@/app/stores/features/tournament/tournamentStoreModel'

export { computeEndDate } from '@/app/stores/features/tournament/tournamentStoreModel'

/**
 * Main tournament store with persistence
 * State persists between navigation but can be reset via View menu or tournament tab
 */
export const useTournamentStore = create<TournamentStore>()(
  persist(
    (set, get) => ({
      ...createInitialTournamentState(),
      ...createTournamentActions(set, get),
    }),
    {
      name: 'playfame-tournament-store',
      // Custom serialization to handle Map
      storage: {
        getItem: (name) => {
          return parsePersistedTournamentValue(localStorage.getItem(name))
        },
        setItem: (name, value) => {
          localStorage.setItem(name, stringifyPersistedTournamentValue(value))
        },
        removeItem: (name) => {
          localStorage.removeItem(name)
        },
      },
      // Only persist these keys
      partialize: (state) => ({
        tournaments: state.tournaments,
        activeTournamentCode: state.activeTournamentCode,
        // Don't persist leaderboard - always use initial data
      }),
    },
  ),
)

/**
 * Hook: Get tournament data (re-renders on change)
 */
export function useTournamentData() {
  return useTournamentStore(
    useShallow((state) => ({
      tournaments: state.tournaments,
      activeTournamentCode: state.activeTournamentCode,
      leaderboard: state.leaderboard,
    })),
  )
}

/**
 * Stable selector for tournament actions.
 * Actions are function references that never change, so no shallow comparison needed.
 */
const selectActions = (state: TournamentStore) => ({
  joinTournament: state.joinTournament,
  recordSpin: state.recordSpin,
  setActiveTournament: state.setActiveTournament,
  addScore: state.addScore,
  endTournament: state.endTournament,
  reset: state.reset,
  loadTournaments: state.loadTournaments,
})

/**
 * Hook: Get tournament actions (stable reference, never causes re-renders)
 *
 * Uses useShallow to ensure the returned object has stable reference.
 * While action functions themselves are stable, the wrapper object must
 * be compared shallowly to prevent infinite re-render loops.
 */
export function useTournamentActions() {
  return useTournamentStore(useShallow(selectActions))
}

/**
 * Hook: Get active tournament
 */
export function useActiveTournament(): Tournament | null {
  return useTournamentStore((state) => {
    if (!state.activeTournamentCode) return null
    return state.tournaments.get(state.activeTournamentCode) ?? null
  })
}

/**
 * Hook: Get tournament by code
 */
export function useTournamentByCode(code: string | null): Tournament | null {
  return useTournamentStore((state) => {
    if (!code) return null
    return state.tournaments.get(code) ?? null
  })
}

/**
 * Selector that returns tournament Map reference.
 * Used internally to avoid recreating arrays on every render.
 */
const selectTournamentsMap = (state: TournamentStore) => state.tournaments

/**
 * Hook: Get all tournaments as array
 *
 * Performance: Selects Map reference and memoizes the array conversion.
 * Array.from only runs when the Map reference changes, not on every render.
 */
export function useTournamentsList(): Tournament[] {
  const tournamentsMap = useTournamentStore(selectTournamentsMap)
  return useMemo(() => Array.from(tournamentsMap.values()), [tournamentsMap])
}

/**
 * Hook: Get running tournaments only
 *
 * Performance: Memoizes both conversion and filtering.
 * Only recalculates when the tournaments Map reference changes.
 */
export function useRunningTournaments(): Tournament[] {
  const tournamentsMap = useTournamentStore(selectTournamentsMap)
  return useMemo(() => Array.from(tournamentsMap.values()).filter((t) => t.status === 'RUNNING'), [tournamentsMap])
}

/**
 * Hook: Get leaderboard
 */
export function useLeaderboard(): LeaderboardEntry[] {
  return useTournamentStore((state) => state.leaderboard)
}
