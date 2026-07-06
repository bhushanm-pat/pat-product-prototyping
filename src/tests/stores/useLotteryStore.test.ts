/**
 * Lottery Store Tests
 *
 * Tests for the lottery promotional feature state management.
 * Covers ticket earning, golden ticket conversion, qualification periods, and draw viewing.
 *
 * NEW MODEL:
 * - Qualification periods loop continuously (10 min each)
 * - At period boundary: draw runs (server-side), result stored as "pending"
 * - User can view draw animation whenever they choose
 * - Golden tickets from one period become regular tickets in the next
 */

import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  useDrawHistory,
  useLotteryDialogState,
  usePeriodCountdown,
  useLotteryStore,
  usePendingDraw,
  useRewardExpirationCountdown,
  useTicketBalance,
  useUIState,
} from '@/app/stores/features/useLotteryStore'
import { DEFAULT_LOTTERY_CONFIG } from '@/app/config/lottery'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { useFreeSpinsStore } from '@/app/stores/offers/useFreeSpinsStore'

describe('useLotteryStore', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    useLotteryStore.getState().reset()
  })

  afterEach(() => {
    useLotteryStore.getState().cleanup()
    vi.useRealTimers()
  })

  describe('initial state', () => {
    it('initializes with zero tickets', () => {
      const { tickets } = useLotteryStore.getState()
      expect(tickets.regularTickets).toBe(0)
      expect(tickets.goldenTickets).toBe(0)
      expect(tickets.sessionTickets).toBe(0)
    })

    it('initializes with no pending draw', () => {
      const { pendingDraw } = useLotteryStore.getState()
      expect(pendingDraw).toBeNull()
    })

    it('initializes dialog as closed', () => {
      const { isDialogOpen } = useLotteryStore.getState()
      expect(isDialogOpen).toBe(false)
    })

    it('uses default lottery config', () => {
      const { config } = useLotteryStore.getState()
      expect(config.ticketsPerGolden).toBe(DEFAULT_LOTTERY_CONFIG.ticketsPerGolden)
      expect(config.prizeDistribution).toEqual(DEFAULT_LOTTERY_CONFIG.prizeDistribution)
      expect(config.periodMinutes).toBe(DEFAULT_LOTTERY_CONFIG.periodMinutes)
    })
  })

  describe('earnTickets', () => {
    it('adds integer tickets to regular balance', () => {
      const { earnTickets } = useLotteryStore.getState()
      earnTickets(5)
      expect(useLotteryStore.getState().tickets.regularTickets).toBe(5)
    })

    it('adds integer tickets to session balance', () => {
      const { earnTickets } = useLotteryStore.getState()
      earnTickets(5)
      expect(useLotteryStore.getState().tickets.sessionTickets).toBe(5)
    })

    it('accumulates fractional progress toward next ticket', () => {
      const { earnTickets } = useLotteryStore.getState()
      earnTickets(0.3)
      expect(useLotteryStore.getState().tickets.progressToNextTicket).toBeCloseTo(0.3)
      earnTickets(0.3)
      expect(useLotteryStore.getState().tickets.progressToNextTicket).toBeCloseTo(0.6)
    })

    it('awards ticket when fractional progress overflows', () => {
      const { earnTickets } = useLotteryStore.getState()
      earnTickets(0.6)
      earnTickets(0.6)
      // 0.6 + 0.6 = 1.2, so 1 ticket earned, 0.2 remaining
      expect(useLotteryStore.getState().tickets.regularTickets).toBe(1)
      expect(useLotteryStore.getState().tickets.progressToNextTicket).toBeCloseTo(0.2)
    })

    it('handles combined integer and fractional amounts', () => {
      const { earnTickets } = useLotteryStore.getState()
      earnTickets(2.5)
      expect(useLotteryStore.getState().tickets.regularTickets).toBe(2)
      expect(useLotteryStore.getState().tickets.progressToNextTicket).toBeCloseTo(0.5)
    })

    it('ignores invalid ticket earning amounts', () => {
      const { earnTickets } = useLotteryStore.getState()
      earnTickets(0)
      earnTickets(-5)
      earnTickets(Number.NaN)

      expect(useLotteryStore.getState().tickets.regularTickets).toBe(0)
      expect(useLotteryStore.getState().tickets.sessionTickets).toBe(0)
      expect(useLotteryStore.getState().tickets.progressToNextTicket).toBe(0)
    })
  })

  describe('golden ticket conversion', () => {
    const ticketsPerGolden = DEFAULT_LOTTERY_CONFIG.ticketsPerGolden

    it('converts regular tickets to golden at configured rate', () => {
      const { earnTickets } = useLotteryStore.getState()
      earnTickets(ticketsPerGolden)
      const { tickets } = useLotteryStore.getState()
      expect(tickets.goldenTickets).toBe(1)
    })

    it('calculates golden progress correctly', () => {
      const { earnTickets } = useLotteryStore.getState()
      earnTickets(ticketsPerGolden / 2)
      const { tickets } = useLotteryStore.getState()
      expect(tickets.goldenProgress).toBeCloseTo(0.5)
    })

    it('resets golden progress after earning a golden ticket', () => {
      const { earnTickets } = useLotteryStore.getState()
      earnTickets(ticketsPerGolden + ticketsPerGolden / 2)
      const { tickets } = useLotteryStore.getState()
      // Should have 1 golden ticket and 50% progress to next
      expect(tickets.goldenTickets).toBe(1)
      expect(tickets.goldenProgress).toBeCloseTo(0.5)
    })

    it('accumulates multiple golden tickets', () => {
      const { earnTickets } = useLotteryStore.getState()
      earnTickets(ticketsPerGolden * 3)
      expect(useLotteryStore.getState().tickets.goldenTickets).toBe(3)
    })
  })

  describe('simulateWager', () => {
    it('converts SC wager to tickets at configured rate', () => {
      const { simulateWager } = useLotteryStore.getState()
      // ticketsPerSC = 0.01, so 100 SC = 1 ticket
      simulateWager(100)
      expect(useLotteryStore.getState().tickets.regularTickets).toBe(1)
    })

    it('accumulates fractional wagers', () => {
      const { simulateWager } = useLotteryStore.getState()
      // 50 SC = 0.5 tickets
      simulateWager(50)
      expect(useLotteryStore.getState().tickets.progressToNextTicket).toBeCloseTo(0.5)
      simulateWager(50)
      expect(useLotteryStore.getState().tickets.regularTickets).toBe(1)
    })

    it('ignores invalid wager amounts', () => {
      const { simulateWager } = useLotteryStore.getState()
      simulateWager(0)
      simulateWager(-100)
      simulateWager(Number.NaN)

      expect(useLotteryStore.getState().tickets.regularTickets).toBe(0)
      expect(useLotteryStore.getState().tickets.progressToNextTicket).toBe(0)
    })
  })

  describe('setTickets', () => {
    it('sets regular tickets to specific value', () => {
      const { setTickets } = useLotteryStore.getState()
      setTickets(42)
      expect(useLotteryStore.getState().tickets.regularTickets).toBe(42)
    })

    it('does not allow negative values', () => {
      const { setTickets } = useLotteryStore.getState()
      setTickets(-10)
      expect(useLotteryStore.getState().tickets.regularTickets).toBe(0)
    })

    it('normalizes non-integer and non-finite values', () => {
      const { setTickets } = useLotteryStore.getState()
      setTickets(4.9)
      expect(useLotteryStore.getState().tickets.regularTickets).toBe(4)

      setTickets(Number.NaN)
      expect(useLotteryStore.getState().tickets.regularTickets).toBe(0)
    })
  })

  describe('resetTickets', () => {
    it('resets regular tickets to zero', () => {
      const { earnTickets, resetTickets } = useLotteryStore.getState()
      earnTickets(100)
      resetTickets()
      expect(useLotteryStore.getState().tickets.regularTickets).toBe(0)
    })

    it('resets session tickets to zero', () => {
      const { earnTickets, resetTickets } = useLotteryStore.getState()
      earnTickets(50)
      resetTickets()
      expect(useLotteryStore.getState().tickets.sessionTickets).toBe(0)
    })

    it('preserves golden tickets', () => {
      const { earnTickets, resetTickets } = useLotteryStore.getState()
      earnTickets(DEFAULT_LOTTERY_CONFIG.ticketsPerGolden * 2)
      resetTickets()
      expect(useLotteryStore.getState().tickets.goldenTickets).toBe(2)
    })
  })

  describe('dialog state', () => {
    it('opens dialog', () => {
      const { openDialog } = useLotteryStore.getState()
      openDialog()
      expect(useLotteryStore.getState().isDialogOpen).toBe(true)
    })

    it('closes dialog', () => {
      const { openDialog, closeDialog } = useLotteryStore.getState()
      openDialog()
      closeDialog()
      expect(useLotteryStore.getState().isDialogOpen).toBe(false)
    })
  })

  describe('force win/lose flags', () => {
    it('sets force win position', () => {
      const { setForceWin } = useLotteryStore.getState()
      setForceWin(1)
      expect(useLotteryStore.getState().forceWinPosition).toBe(1)
      expect(useLotteryStore.getState().forceLose).toBe(false)
    })

    it('clears force win when setting force lose', () => {
      const { setForceWin, setForceLose } = useLotteryStore.getState()
      setForceWin(1)
      setForceLose(true)
      expect(useLotteryStore.getState().forceWinPosition).toBeNull()
      expect(useLotteryStore.getState().forceLose).toBe(true)
    })

    it('clears force lose when setting force win', () => {
      const { setForceWin, setForceLose } = useLotteryStore.getState()
      setForceLose(true)
      setForceWin(3)
      expect(useLotteryStore.getState().forceWinPosition).toBe(3)
      expect(useLotteryStore.getState().forceLose).toBe(false)
    })
  })

  describe('qualification period boundary', () => {
    it('generates pending draw at period end', () => {
      const { earnTickets, triggerImmediatePeriodEnd } = useLotteryStore.getState()
      earnTickets(5)
      triggerImmediatePeriodEnd()

      // Advance past the period boundary
      act(() => {
        vi.advanceTimersByTime(2000)
      })

      const { pendingDraw } = useLotteryStore.getState()
      expect(pendingDraw?.ticketsUsed).toBe(5)
    })

    it('converts golden tickets to regular at period boundary', () => {
      const { earnTickets, triggerImmediatePeriodEnd } = useLotteryStore.getState()
      const ticketsPerGolden = DEFAULT_LOTTERY_CONFIG.ticketsPerGolden

      // Earn enough for 2 golden tickets
      earnTickets(ticketsPerGolden * 2 + 3) // 2 golden, 3 regular

      const stateBefore = useLotteryStore.getState().tickets
      expect(stateBefore.goldenTickets).toBe(2)
      expect(stateBefore.regularTickets).toBe(ticketsPerGolden * 2 + 3)

      triggerImmediatePeriodEnd()
      act(() => {
        vi.advanceTimersByTime(2000)
      })

      // After boundary: golden (2) become regular, old regular are consumed
      const stateAfter = useLotteryStore.getState().tickets
      expect(stateAfter.goldenTickets).toBe(0)
      expect(stateAfter.regularTickets).toBe(2) // Golden tickets became regular
    })

    it('creates new period after boundary', () => {
      const { triggerImmediatePeriodEnd } = useLotteryStore.getState()
      const oldPeriodId = useLotteryStore.getState().currentPeriod?.id

      triggerImmediatePeriodEnd()
      act(() => {
        vi.advanceTimersByTime(2000)
      })

      const newPeriodId = useLotteryStore.getState().currentPeriod?.id
      expect(newPeriodId).not.toBe(oldPeriodId)
    })
  })

  describe('draw viewing', () => {
    it('starts viewing draw when pending draw exists', () => {
      const { preparePreviewMode } = useLotteryStore.getState()
      preparePreviewMode('draw')

      expect(useLotteryStore.getState().isViewingDraw).toBe(true)
      expect(useLotteryStore.getState().drawAnimationPhase).toBe('animating')
    })

    it('transitions to results after animation', () => {
      const { preparePreviewMode } = useLotteryStore.getState()
      preparePreviewMode('draw')

      // Advance past animation duration
      act(() => {
        vi.advanceTimersByTime(DEFAULT_LOTTERY_CONFIG.animationDurationMs + 100)
      })

      expect(useLotteryStore.getState().drawAnimationPhase).toBe('results')
    })

    it('skip animation jumps to results', () => {
      const { preparePreviewMode, skipAnimation } = useLotteryStore.getState()
      preparePreviewMode('draw')

      skipAnimation()

      expect(useLotteryStore.getState().drawAnimationPhase).toBe('results')
      expect(useLotteryStore.getState().isAnimationSkipped).toBe(true)
    })

    it('finishViewingDraw clears pending draw', () => {
      const { preparePreviewMode, finishViewingDraw } = useLotteryStore.getState()
      preparePreviewMode('win')

      finishViewingDraw()

      expect(useLotteryStore.getState().pendingDraw).toBeNull()
      expect(useLotteryStore.getState().isViewingDraw).toBe(false)
    })

    it('finishViewingDraw adds to history', () => {
      const { preparePreviewMode, finishViewingDraw } = useLotteryStore.getState()
      preparePreviewMode('win')

      expect(useLotteryStore.getState().drawHistory.length).toBe(0)

      finishViewingDraw()

      expect(useLotteryStore.getState().drawHistory.length).toBe(1)
    })
  })

  describe('UI state', () => {
    it('returns collecting when no pending draw', () => {
      const { result } = renderHook(() => useUIState())
      expect(result.current).toBe('collecting')
    })

    it('returns draw_available when pending draw exists', () => {
      const { preparePreviewMode } = useLotteryStore.getState()
      preparePreviewMode('win')

      const { result } = renderHook(() => useUIState())
      expect(result.current).toBe('draw_available')
    })

    it('updates claim availability when reward expiration passes without store mutation', () => {
      const now = Date.UTC(2026, 5, 7, 15)
      vi.setSystemTime(now)
      const { preparePreviewMode } = useLotteryStore.getState()
      preparePreviewMode('claim')
      const reward = useLotteryStore.getState().unclaimedReward
      if (!reward) throw new Error('Expected preview claim reward')
      useLotteryStore.setState({ unclaimedReward: { ...reward, expirationTime: now + 1000 } })

      const { result } = renderHook(() => useUIState())
      expect(result.current).toBe('claim_available')

      act(() => {
        vi.advanceTimersByTime(2500)
      })

      expect(result.current).toBe('collecting')
    })
  })

  describe('countdowns', () => {
    it('updates period countdown from the shared current-time hook', () => {
      const now = Date.UTC(2026, 5, 7, 15)
      vi.setSystemTime(now)
      useLotteryStore.getState().setCountdownTo(10)

      const { result } = renderHook(() => usePeriodCountdown())
      expect(result.current).toBe(10)

      act(() => {
        vi.advanceTimersByTime(3000)
      })

      expect(result.current).toBe(7)
    })

    it('updates reward expiration countdown from the shared current-time hook', () => {
      const now = Date.UTC(2026, 5, 7, 15)
      vi.setSystemTime(now)
      const { preparePreviewMode } = useLotteryStore.getState()
      preparePreviewMode('claim')
      const reward = useLotteryStore.getState().unclaimedReward
      if (!reward) throw new Error('Expected preview claim reward')
      useLotteryStore.setState({ unclaimedReward: { ...reward, expirationTime: now + 5000 } })

      const { result } = renderHook(() => useRewardExpirationCountdown())
      expect(result.current).toBe(5)

      act(() => {
        vi.advanceTimersByTime(3000)
      })

      expect(result.current).toBe(2)
    })
  })

  describe('claimReward', () => {
    it('moves claim-available state back to collecting after reward claim', () => {
      const { claimReward, preparePreviewMode } = useLotteryStore.getState()
      preparePreviewMode('claim')

      const { result } = renderHook(() => useUIState())
      expect(result.current).toBe('claim_available')

      act(() => {
        claimReward()
      })

      expect(result.current).toBe('collecting')
    })
  })

  describe('reward fulfillment', () => {
    beforeEach(() => {
      useWalletStore.getState().reset()
      useFreeSpinsStore.getState().reset()
    })

    afterEach(() => {
      useWalletStore.getState().reset()
      useFreeSpinsStore.getState().reset()
    })

    it('credits GC amount, SC amount, and free spins once for a winning draw', () => {
      const store = useLotteryStore.getState()
      store.preparePreviewMode('win')

      const won = useLotteryStore.getState().pendingDraw?.result
      if (won?.type !== 'won') throw new Error('Expected a winning pending draw')
      // Position-1 win against the default config: 40% of 50000 GC, 200 SC, 10 free spins.
      expect(won.amount).toBe(20000)
      expect(won.scAmount).toBe(200)
      expect(won.freeSpins).toBe(10)

      const gcBefore = useWalletStore.getState().gc
      const scBefore = useWalletStore.getState().sc

      // Mirror the dialog flow: bank the reward, then claim it.
      store.finishViewingDraw()
      const banked = useLotteryStore.getState().unclaimedReward
      if (!banked) throw new Error('Expected the winning draw to be banked as an unclaimed reward')
      expect(banked.currency).toBe('GC')

      act(() => {
        store.claimReward()
      })

      // GC main prize credited to GC wallet (not SC), SC secondary prize credited to SC wallet.
      expect(useWalletStore.getState().gc).toBe(gcBefore + won.amount)
      expect(useWalletStore.getState().sc).toBe(scBefore + won.scAmount)

      const offer = useFreeSpinsStore.getState().currentOffer
      expect(offer?.spinsCount).toBe(won.freeSpins)
      expect(offer?.id).toBe(`fs-lottery-${banked.periodId}`)

      expect(useLotteryStore.getState().unclaimedReward).toBeNull()
    })

    it('does not credit twice when claimReward is called again', () => {
      const store = useLotteryStore.getState()
      store.preparePreviewMode('win')
      store.finishViewingDraw()

      act(() => {
        store.claimReward()
      })

      const gcAfterFirst = useWalletStore.getState().gc
      const scAfterFirst = useWalletStore.getState().sc

      act(() => {
        store.claimReward()
      })

      expect(useWalletStore.getState().gc).toBe(gcAfterFirst)
      expect(useWalletStore.getState().sc).toBe(scAfterFirst)
      expect(useLotteryStore.getState().unclaimedReward).toBeNull()
    })
  })

  describe('useTicketBalance hook', () => {
    it('returns ticket balance values', () => {
      const { result } = renderHook(() => useTicketBalance())
      expect(result.current.regularTickets).toBe(0)
      expect(result.current.goldenTickets).toBe(0)
    })

    it('updates when store changes', () => {
      const { result } = renderHook(() => useTicketBalance())
      act(() => {
        useLotteryStore.getState().earnTickets(5)
      })
      expect(result.current.regularTickets).toBe(5)
    })
  })

  describe('useLotteryDialogState hook', () => {
    it('returns dialog state and actions', () => {
      const { result } = renderHook(() => useLotteryDialogState())
      expect(result.current.isOpen).toBe(false)
    })

    it('opens dialog via hook', () => {
      const { result } = renderHook(() => useLotteryDialogState())
      act(() => {
        result.current.open()
      })
      expect(result.current.isOpen).toBe(true)
    })
  })

  describe('usePendingDraw hook', () => {
    it('returns null when no pending draw', () => {
      const { result } = renderHook(() => usePendingDraw())
      expect(result.current).toBeNull()
    })

    it('returns pending draw after period boundary', () => {
      const { preparePreviewMode } = useLotteryStore.getState()
      preparePreviewMode('win')

      const { result } = renderHook(() => usePendingDraw())
      expect(result.current?.result.type).toBe('won')
    })
  })

  describe('useDrawHistory hook', () => {
    it('returns empty array initially', () => {
      const { result } = renderHook(() => useDrawHistory())
      expect(result.current).toEqual([])
    })
  })

  describe('preparePreviewMode', () => {
    it('prepares active mode with no pending draw', () => {
      const { preparePreviewMode } = useLotteryStore.getState()
      preparePreviewMode('active')
      const { pendingDraw, isViewingDraw } = useLotteryStore.getState()
      expect(pendingDraw).toBeNull()
      expect(isViewingDraw).toBe(false)
    })

    it('prepares draw mode with animating state', () => {
      const { preparePreviewMode } = useLotteryStore.getState()
      preparePreviewMode('draw')
      const { isViewingDraw, drawAnimationPhase } = useLotteryStore.getState()
      expect(isViewingDraw).toBe(true)
      expect(drawAnimationPhase).toBe('animating')
    })

    it('prepares win mode with winning result', () => {
      const { preparePreviewMode } = useLotteryStore.getState()
      preparePreviewMode('win')
      const { pendingDraw, drawAnimationPhase } = useLotteryStore.getState()
      expect(pendingDraw?.result.type).toBe('won')
      expect(drawAnimationPhase).toBe('results')
    })

    it('prepares fail mode with losing result', () => {
      const { preparePreviewMode } = useLotteryStore.getState()
      preparePreviewMode('fail')
      const { pendingDraw, drawAnimationPhase } = useLotteryStore.getState()
      expect(pendingDraw?.result.type).toBe('lost')
      expect(drawAnimationPhase).toBe('results')
    })

    it('clears force flags in all modes', () => {
      const { setForceWin, preparePreviewMode } = useLotteryStore.getState()
      setForceWin(1)
      preparePreviewMode('active')
      const { forceWinPosition, forceLose } = useLotteryStore.getState()
      expect(forceWinPosition).toBeNull()
      expect(forceLose).toBe(false)
    })
  })

  describe('prize distribution configuration', () => {
    it('has 10 winners in default distribution', () => {
      expect(DEFAULT_LOTTERY_CONFIG.prizeDistribution.length).toBe(10)
    })

    it('distribution sums to 100%', () => {
      const sum = DEFAULT_LOTTERY_CONFIG.prizeDistribution.reduce((a, b) => a + b, 0)
      expect(sum).toBe(100)
    })

    it('has descending prize percentages', () => {
      const distribution = DEFAULT_LOTTERY_CONFIG.prizeDistribution
      for (let i = 0; i < distribution.length - 1; i++) {
        expect(distribution[i]!).toBeGreaterThanOrEqual(distribution[i + 1]!)
      }
    })
  })
})
