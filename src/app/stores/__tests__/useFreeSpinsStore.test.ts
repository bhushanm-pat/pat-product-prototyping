import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import { nth } from '@/tests/setup'
import { useFreeSpinsStore, useRemainingSpins } from '../offers/useFreeSpinsStore'

describe('useFreeSpinsStore', () => {
  beforeEach(() => {
    useFreeSpinsStore.getState().reset()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('initial state', () => {
    it('starts with a mock offer', () => {
      const { currentOffer } = useFreeSpinsStore.getState()
      expect(currentOffer?.spinsCount).toBe(10)
      expect(currentOffer?.games).toHaveLength(3)
    })

    it('starts with empty activated spins', () => {
      expect(useFreeSpinsStore.getState().activatedSpins.size).toBe(0)
    })
  })

  describe('activateOffer', () => {
    it('moves spins from offer to activated map for the chosen game', () => {
      const gameCode = nth(useFreeSpinsStore.getState().currentOffer!.games, 0).code
      useFreeSpinsStore.getState().activateOffer(gameCode)

      expect(useFreeSpinsStore.getState().currentOffer).toBeNull()
      expect(useFreeSpinsStore.getState().activatedSpins.get(gameCode)).toBe(10)
    })

    it('accumulates spins if activated multiple times for the same game', () => {
      const gameCode = 'test-game'
      // Set up an offer
      useFreeSpinsStore.getState().setOffer({
        id: 'offer-1',
        spinsCount: 5,
        currency: 'SC',
        games: [{ code: gameCode, name: 'Test Game' }],
        expiresAt: Date.now() + 60_000,
      })
      useFreeSpinsStore.getState().activateOffer(gameCode)

      // Set up another offer
      useFreeSpinsStore.getState().setOffer({
        id: 'offer-2',
        spinsCount: 3,
        currency: 'SC',
        games: [{ code: gameCode, name: 'Test Game' }],
        expiresAt: Date.now() + 60_000,
      })
      useFreeSpinsStore.getState().activateOffer(gameCode)

      expect(useFreeSpinsStore.getState().activatedSpins.get(gameCode)).toBe(8)
    })

    it('normalizes finite fractional spin counts before activation', () => {
      const gameCode = 'fractional-game'
      useFreeSpinsStore.getState().setOffer({
        id: 'fractional-spins',
        spinsCount: 3.8,
        currency: 'SC',
        games: [{ code: gameCode, name: 'Fractional Game' }],
        expiresAt: Date.now() + 60_000,
      })

      useFreeSpinsStore.getState().activateOffer(gameCode)

      expect(useFreeSpinsStore.getState().activatedSpins.get(gameCode)).toBe(3)
    })

    it('does not activate corrupt spin counts', () => {
      const gameCode = 'corrupt-game'
      useFreeSpinsStore.setState({
        currentOffer: {
          id: 'corrupt-spins',
          spinsCount: Number.NaN,
          currency: 'SC',
          games: [{ code: gameCode, name: 'Corrupt Game' }],
          expiresAt: Date.now() + 60_000,
        },
      })

      useFreeSpinsStore.getState().activateOffer(gameCode)

      expect(useFreeSpinsStore.getState().currentOffer).toBeNull()
      expect(useFreeSpinsStore.getState().activatedSpins.has(gameCode)).toBe(false)
    })

    it('does nothing when no current offer exists', () => {
      useFreeSpinsStore.getState().dismissOffer()
      useFreeSpinsStore.getState().activateOffer('any-game')
      expect(useFreeSpinsStore.getState().activatedSpins.size).toBe(0)
    })
  })

  describe('dismissOffer', () => {
    it('clears the current offer without activating', () => {
      useFreeSpinsStore.getState().dismissOffer()
      expect(useFreeSpinsStore.getState().currentOffer).toBeNull()
      expect(useFreeSpinsStore.getState().activatedSpins.size).toBe(0)
    })
  })

  describe('consumeSpin', () => {
    it('decrements remaining spins and returns true', () => {
      const gameCode = nth(useFreeSpinsStore.getState().currentOffer!.games, 0).code
      useFreeSpinsStore.getState().activateOffer(gameCode)

      const result = useFreeSpinsStore.getState().consumeSpin(gameCode)
      expect(result).toBe(true)
      expect(useFreeSpinsStore.getState().activatedSpins.get(gameCode)).toBe(9)
    })

    it('returns false when no spins remain for game', () => {
      const result = useFreeSpinsStore.getState().consumeSpin('no-spins-game')
      expect(result).toBe(false)
    })

    it('removes game from map when last spin is used', () => {
      useFreeSpinsStore.getState().setOffer({
        id: 'one-spin',
        spinsCount: 1,
        currency: 'GC',
        games: [{ code: 'game-x', name: 'Game X' }],
        expiresAt: Date.now() + 60_000,
      })
      useFreeSpinsStore.getState().activateOffer('game-x')
      expect(useFreeSpinsStore.getState().activatedSpins.has('game-x')).toBe(true)

      useFreeSpinsStore.getState().consumeSpin('game-x')
      expect(useFreeSpinsStore.getState().activatedSpins.has('game-x')).toBe(false)
    })

    it('consuming all spins one by one works correctly', () => {
      useFreeSpinsStore.getState().setOffer({
        id: 'three-spins',
        spinsCount: 3,
        currency: 'SC',
        games: [{ code: 'game-y', name: 'Game Y' }],
        expiresAt: Date.now() + 60_000,
      })
      useFreeSpinsStore.getState().activateOffer('game-y')

      expect(useFreeSpinsStore.getState().consumeSpin('game-y')).toBe(true) // 2 left
      expect(useFreeSpinsStore.getState().consumeSpin('game-y')).toBe(true) // 1 left
      expect(useFreeSpinsStore.getState().consumeSpin('game-y')).toBe(true) // 0 left, removed
      expect(useFreeSpinsStore.getState().consumeSpin('game-y')).toBe(false) // none left
    })

    it('removes corrupt activated spin counts instead of treating wagers as free forever', () => {
      useFreeSpinsStore.setState({
        activatedSpins: new Map([['corrupt-game', Number.NaN]]),
      })

      expect(useFreeSpinsStore.getState().consumeSpin('corrupt-game')).toBe(false)
      expect(useFreeSpinsStore.getState().activatedSpins.has('corrupt-game')).toBe(false)
    })
  })

  describe('setOffer', () => {
    it('replaces the current offer', () => {
      const newOffer = {
        id: 'new-offer',
        spinsCount: 20,
        currency: 'GC' as const,
        games: [{ code: 'new-game', name: 'New Game' }],
        expiresAt: Date.now() + 120_000,
      }
      useFreeSpinsStore.getState().setOffer(newOffer)
      expect(useFreeSpinsStore.getState().currentOffer?.id).toBe('new-offer')
    })

    it('rejects non-positive and non-finite spin counts', () => {
      for (const spinsCount of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
        useFreeSpinsStore.getState().setOffer({
          id: `invalid-${String(spinsCount)}`,
          spinsCount,
          currency: 'SC',
          games: [{ code: 'invalid-game', name: 'Invalid Game' }],
          expiresAt: Date.now() + 60_000,
        })

        expect(useFreeSpinsStore.getState().currentOffer).toBeNull()
      }
    })

    it('can clear offer with null', () => {
      useFreeSpinsStore.getState().setOffer(null)
      expect(useFreeSpinsStore.getState().currentOffer).toBeNull()
    })
  })

  describe('grantSpins', () => {
    it('sets an SC offer with the given id and spin count', () => {
      useFreeSpinsStore.getState().grantSpins('fs-daily-123', 7)

      const { currentOffer } = useFreeSpinsStore.getState()
      expect(currentOffer?.id).toBe('fs-daily-123')
      expect(currentOffer?.spinsCount).toBe(7)
      expect(currentOffer?.currency).toBe('SC')
    })

    it('falls back to the default game roster when no current offer exists', () => {
      useFreeSpinsStore.getState().dismissOffer()
      expect(useFreeSpinsStore.getState().currentOffer).toBeNull()

      useFreeSpinsStore.getState().grantSpins('fs-set-aztec', 5)

      const games = useFreeSpinsStore.getState().currentOffer?.games
      expect(games?.map((game) => game.code)).toEqual(['oa_aztec_fire', 'oa_gold_rush', 'oa_lucky_gems'])
    })

    it('preserves the current offer game roster when one exists', () => {
      useFreeSpinsStore.getState().setOffer({
        id: 'carry-over',
        spinsCount: 4,
        currency: 'SC',
        games: [{ code: 'oa_custom', name: 'Custom Game' }],
        expiresAt: Date.now() + 60_000,
      })

      useFreeSpinsStore.getState().grantSpins('fs-daily-456', 3)

      const games = useFreeSpinsStore.getState().currentOffer?.games
      expect(games?.map((game) => game.code)).toEqual(['oa_custom'])
    })

    it('sets the offer expiry 24h ahead of grant time', () => {
      const now = Date.UTC(2026, 5, 7, 12)
      vi.useFakeTimers()
      vi.setSystemTime(now)

      useFreeSpinsStore.getState().grantSpins('fs-daily-789', 8)

      expect(useFreeSpinsStore.getState().currentOffer?.expiresAt).toBe(now + 24 * 60 * 60 * 1000)
    })

    it('goes through normalization and rejects non-positive counts', () => {
      useFreeSpinsStore.getState().grantSpins('fs-invalid', 0)
      expect(useFreeSpinsStore.getState().currentOffer).toBeNull()
    })
  })

  describe('reset', () => {
    it('restores initial mock offer and clears activations', () => {
      useFreeSpinsStore.getState().activateOffer(nth(useFreeSpinsStore.getState().currentOffer!.games, 0).code)
      expect(useFreeSpinsStore.getState().currentOffer).toBeNull()
      expect(useFreeSpinsStore.getState().activatedSpins.size).toBe(1)

      useFreeSpinsStore.getState().reset()

      expect(useFreeSpinsStore.getState().currentOffer?.spinsCount).toBe(10)
      expect(useFreeSpinsStore.getState().activatedSpins.size).toBe(0)
    })

    it('refreshes mock offer expiry from the reset time', () => {
      const start = Date.UTC(2026, 5, 7, 12)
      vi.useFakeTimers()
      vi.setSystemTime(start)

      useFreeSpinsStore.getState().reset()
      expect(useFreeSpinsStore.getState().currentOffer?.expiresAt).toBe(start + 24 * 60 * 60 * 1000)

      vi.setSystemTime(start + 60_000)
      useFreeSpinsStore.getState().reset()
      expect(useFreeSpinsStore.getState().currentOffer?.expiresAt).toBe(start + 60_000 + 24 * 60 * 60 * 1000)
    })
  })

  describe('useRemainingSpins hook', () => {
    it('returns 0 for a game with no activated spins', () => {
      const { result } = renderHook(() => useRemainingSpins('nonexistent'))
      expect(result.current).toBe(0)
    })

    it('returns remaining count for activated game', () => {
      const gameCode = nth(useFreeSpinsStore.getState().currentOffer!.games, 0).code
      useFreeSpinsStore.getState().activateOffer(gameCode)

      const { result } = renderHook(() => useRemainingSpins(gameCode))
      expect(result.current).toBe(10)
    })
  })
})
