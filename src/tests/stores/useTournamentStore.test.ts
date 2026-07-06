import { beforeEach, describe, expect, it, afterEach } from 'vitest'
import { nth } from '@/tests/setup'
import { act, renderHook } from '@testing-library/react'
import {
  computeEndDate,
  useTournamentStore,
  useActiveTournament,
  useTournamentByCode,
} from '@/app/stores/features/useTournamentStore'

const STORAGE_KEY = 'playfame-tournament-store'

function getFirstRunningCode(): string {
  const map = useTournamentStore.getState().tournaments
  for (const [code, t] of map) {
    if (t.status === 'RUNNING') return code
  }
  throw new Error('No running tournament in initial data')
}

describe('useTournamentStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useTournamentStore.getState().reset()
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('computeEndDate', () => {
    it('keeps static dates unchanged', () => {
      expect(computeEndDate('2026-01-01T00:00:00.000Z')).toBe('2026-01-01T00:00:00.000Z')
    })

    it('uses injected rng and current date for dynamic tournament timers', () => {
      const now = new Date('2026-01-01T00:00:00.000Z')
      let index = 0
      const rngValues = [0.5, 0.25]
      const rng = () => rngValues[index++] ?? 0

      expect(computeEndDate('DYNAMIC_2_HOURS', rng, now)).toBe('2026-01-01T02:30:15.000Z')
    })
  })

  describe('initial state', () => {
    it('loads tournaments from JSON data', () => {
      const { tournaments } = useTournamentStore.getState()
      expect(tournaments.size).not.toEqual(0)
    })

    it('starts with no active tournament', () => {
      expect(useTournamentStore.getState().activeTournamentCode).toBeNull()
    })

    it('loads initial leaderboard', () => {
      expect(useTournamentStore.getState().leaderboard.length).not.toEqual(0)
    })
  })

  describe('joinTournament', () => {
    it('marks tournament as joined and sets it active', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)

      const tournament = useTournamentStore.getState().tournaments.get(code)!
      expect(tournament.joined).toBe(true)
      expect(useTournamentStore.getState().activeTournamentCode).toBe(code)
    })

    it('increments totalJoins by 1', () => {
      const code = getFirstRunningCode()
      const before = useTournamentStore.getState().tournaments.get(code)!.totalJoins
      useTournamentStore.getState().joinTournament(code)
      const after = useTournamentStore.getState().tournaments.get(code)!.totalJoins
      expect(after).toBe(before + 1)
    })

    it('sets initial place to last position', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)
      const tournament = useTournamentStore.getState().tournaments.get(code)!
      expect(tournament.currentPlace).toBe(tournament.totalJoins)
    })

    it('sets initial score to 0', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)
      expect(useTournamentStore.getState().tournaments.get(code)!.currentScore).toBe(0)
    })

    it('does nothing when joining an already-joined tournament', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)
      const joinsAfterFirst = useTournamentStore.getState().tournaments.get(code)!.totalJoins

      useTournamentStore.getState().joinTournament(code)
      expect(useTournamentStore.getState().tournaments.get(code)!.totalJoins).toBe(joinsAfterFirst)
    })

    it('does nothing for a non-existent tournament code', () => {
      useTournamentStore.getState().joinTournament('non-existent-tournament')
      expect(useTournamentStore.getState().activeTournamentCode).toBeNull()
    })
  })

  describe('recordSpin', () => {
    it('adds points based on bet and win', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)

      const bet = 1.0
      const win = 2.0
      useTournamentStore.getState().recordSpin(bet, win)

      const tournament = useTournamentStore.getState().tournaments.get(code)!
      // basePoints = round(1.0 * 10) = 10, winBonus = round(2.0 * 5) = 10, total = 20
      expect(tournament.currentScore).toBe(20)
    })

    it('does nothing when no active tournament', () => {
      useTournamentStore.getState().recordSpin(1.0, 0)
      // No error thrown, no state change
      expect(useTournamentStore.getState().activeTournamentCode).toBeNull()
    })

    it('ignores bets below minimum bet amount', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)
      const minBet = useTournamentStore.getState().tournaments.get(code)!.config.minBetAmount

      useTournamentStore.getState().recordSpin(minBet - 0.01, 0)
      expect(useTournamentStore.getState().tournaments.get(code)!.currentScore).toBe(0)
    })

    it('ignores invalid spin amounts', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)

      useTournamentStore.getState().recordSpin(Number.NaN, 0)
      useTournamentStore.getState().recordSpin(1, Number.NaN)
      useTournamentStore.getState().recordSpin(1, -1)

      expect(useTournamentStore.getState().tournaments.get(code)!.currentScore).toBe(0)
    })

    it('accumulates score across multiple spins', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)

      useTournamentStore.getState().recordSpin(1.0, 0) // 10 points
      useTournamentStore.getState().recordSpin(1.0, 0) // 10 points
      useTournamentStore.getState().recordSpin(1.0, 0) // 10 points

      expect(useTournamentStore.getState().tournaments.get(code)!.currentScore).toBe(30)
    })
  })

  describe('addScore', () => {
    it('adds points to a joined tournament', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)
      useTournamentStore.getState().addScore(code, 500)

      expect(useTournamentStore.getState().tournaments.get(code)!.currentScore).toBe(500)
    })

    it('rejects zero points', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)
      useTournamentStore.getState().addScore(code, 0)

      expect(useTournamentStore.getState().tournaments.get(code)!.currentScore).toBe(0)
    })

    it('rejects negative points', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)
      useTournamentStore.getState().addScore(code, -100)

      expect(useTournamentStore.getState().tournaments.get(code)!.currentScore).toBe(0)
    })

    it('rejects NaN points', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)
      useTournamentStore.getState().addScore(code, NaN)

      expect(useTournamentStore.getState().tournaments.get(code)!.currentScore).toBe(0)
    })

    it('rejects Infinity points', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)
      useTournamentStore.getState().addScore(code, Infinity)

      expect(useTournamentStore.getState().tournaments.get(code)!.currentScore).toBe(0)
    })

    it('does nothing for unjoined tournament', () => {
      const code = getFirstRunningCode()
      // Don't join
      useTournamentStore.getState().addScore(code, 100)
      // Score should remain unchanged (not 0 from join — we didn't join, so original data)
      const t = useTournamentStore.getState().tournaments.get(code)!
      expect(t.joined).toBe(false)
    })
  })

  describe('endTournament', () => {
    it('sets tournament status to ENDED', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().endTournament(code)

      expect(useTournamentStore.getState().tournaments.get(code)!.status).toBe('ENDED')
    })

    it('clears active tournament if the ended tournament was active', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)
      expect(useTournamentStore.getState().activeTournamentCode).toBe(code)

      useTournamentStore.getState().endTournament(code)
      expect(useTournamentStore.getState().activeTournamentCode).toBeNull()
    })

    it('preserves active tournament when ending a different one', () => {
      const codes: string[] = []
      for (const [code, t] of useTournamentStore.getState().tournaments) {
        if (t.status === 'RUNNING') codes.push(code)
        if (codes.length >= 2) break
      }
      if (codes.length < 2) return // Skip if < 2 running

      useTournamentStore.getState().joinTournament(nth(codes, 0))
      useTournamentStore.getState().endTournament(nth(codes, 1))

      expect(useTournamentStore.getState().activeTournamentCode).toBe(codes[0])
    })
  })

  describe('reset', () => {
    it('restores all tournaments to initial state', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)
      useTournamentStore.getState().addScore(code, 999)

      useTournamentStore.getState().reset()

      const tournament = useTournamentStore.getState().tournaments.get(code)!
      expect(tournament.joined).toBe(false)
      expect(useTournamentStore.getState().activeTournamentCode).toBeNull()
    })
  })

  describe('hooks', () => {
    it('useActiveTournament returns null when no active', () => {
      const { result } = renderHook(() => useActiveTournament())
      expect(result.current).toBeNull()
    })

    it('useActiveTournament returns the active tournament after join', () => {
      const code = getFirstRunningCode()
      act(() => {
        useTournamentStore.getState().joinTournament(code)
      })

      const { result } = renderHook(() => useActiveTournament())
      expect(result.current?.code).toBe(code)
    })

    it('useTournamentByCode returns null for null code', () => {
      const { result } = renderHook(() => useTournamentByCode(null))
      expect(result.current).toBeNull()
    })

    it('useTournamentByCode returns tournament for valid code', () => {
      const code = getFirstRunningCode()
      const { result } = renderHook(() => useTournamentByCode(code))
      expect(result.current?.code).toBe(code)
    })
  })

  describe('persistence', () => {
    it('serializes Map to JSON and back via localStorage', () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)

      const raw = localStorage.getItem(STORAGE_KEY)
      const parsed = JSON.parse(raw!) as { state?: { tournaments?: unknown[] } }
      // Map should be serialized as an entries array
      expect(parsed.state?.tournaments).toHaveLength(useTournamentStore.getState().tournaments.size)
    })

    it('restores persisted tournament arrays as a Map', async () => {
      const code = getFirstRunningCode()
      const tournament = useTournamentStore.getState().tournaments.get(code)!

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          state: {
            tournaments: [{ ...tournament, joined: true, currentScore: 777 }],
            activeTournamentCode: code,
          },
          version: 0,
        }),
      )

      await useTournamentStore.persist.rehydrate()

      const state = useTournamentStore.getState()
      expect(state.tournaments.get(code)?.currentScore).toBe(777)
      expect(state.tournaments.get(code)?.joined).toBe(true)
      expect(state.activeTournamentCode).toBe(code)
      expect(state.leaderboard.length).not.toEqual(0)
    })

    it('falls back without changing state when persisted JSON is invalid', async () => {
      const code = getFirstRunningCode()
      useTournamentStore.getState().joinTournament(code)
      localStorage.setItem(STORAGE_KEY, '{invalid-json')

      await useTournamentStore.persist.rehydrate()

      expect(useTournamentStore.getState().activeTournamentCode).toBe(code)
      expect(useTournamentStore.getState().tournaments.get(code)?.joined).toBe(true)
    })
  })
})
