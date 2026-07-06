import type { TournamentActions, TournamentState } from '@/app/types/tournament'
import {
  addScoreTransition,
  createInitialTournamentState,
  createTournamentMap,
  endTournamentTransition,
  joinTournamentTransition,
  recordSpinTransition,
} from '@/app/stores/features/tournament/tournamentStoreModel'

export type TournamentStore = TournamentState & TournamentActions

type TournamentSet = (
  partial: Partial<TournamentStore> | ((state: TournamentStore) => Partial<TournamentStore>),
) => void
type TournamentGet = () => TournamentStore

/** Creates the action implementation for the tournament Zustand store. */
export function createTournamentActions(set: TournamentSet, get: TournamentGet): TournamentActions {
  return {
    loadTournaments: (tournaments) => {
      set({ tournaments: createTournamentMap(tournaments) })
    },
    joinTournament: (code) => {
      applyTransition(set, joinTournamentTransition(get(), code))
    },
    setActiveTournament: (code) => {
      set({ activeTournamentCode: code })
    },
    recordSpin: (bet, win) => {
      applyTransition(set, recordSpinTransition(get(), bet, win))
    },
    addScore: (code, points) => {
      applyTransition(set, addScoreTransition(get(), code, points))
    },
    endTournament: (code) => {
      applyTransition(set, endTournamentTransition(get(), code))
    },
    reset: () => {
      set(createInitialTournamentState())
    },
  }
}

function applyTransition(set: TournamentSet, patch: Partial<TournamentStore> | null): void {
  if (!patch) return
  set(patch)
}
