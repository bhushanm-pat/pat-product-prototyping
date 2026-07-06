import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SlotMachine } from '@/app/components/game/SlotMachine'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { LINE_MAP, DEFAULT_BET_PER_LINE } from '@/app/components/game/SlotMachine/slotConfig'

describe('SlotMachine Wallet Integration', () => {
  beforeEach(() => {
    useWalletStore.getState().reset()
    vi.useFakeTimers()
  })

  afterEach(() => {
    useWalletStore.getState().reset()
    vi.useRealTimers()
  })

  describe('external balance display', () => {
    it('displays external balance instead of internal balance', () => {
      render(<SlotMachine externalBalance={1234.56} />)

      // Should show external balance, not default internal balance (100000)
      expect(screen.getByText('1,234.56')).toBeInTheDocument()
    })

    it('displays internal balance when no external balance provided', () => {
      render(<SlotMachine />)

      // Should show default internal balance (100000)
      expect(screen.getByText('100,000')).toBeInTheDocument()
    })
  })

  describe('spin button disabled state with external balance', () => {
    it('disables spin when external balance is insufficient', () => {
      // With 9 lines at 10 SC per line, total bet is 90 SC
      // Set balance below minimum bet
      render(<SlotMachine externalBalance={50} />)

      const spinButton = screen.getByRole('button', { name: /spin/i })
      expect(spinButton).toBeDisabled()
    })

    it('enables spin when external balance is sufficient', () => {
      // 90 SC is the minimum (9 lines x 10 SC)
      render(<SlotMachine externalBalance={100} />)

      const spinButton = screen.getByRole('button', { name: /spin/i })
      expect(spinButton).not.toBeDisabled()
    })

    it('enables spin with exact minimum balance', () => {
      // Exact minimum: 9 lines x 10 SC = 90 SC
      const minBet = LINE_MAP.length * DEFAULT_BET_PER_LINE
      render(<SlotMachine externalBalance={minBet} />)

      const spinButton = screen.getByRole('button', { name: /spin/i })
      expect(spinButton).not.toBeDisabled()
    })
  })

  describe('balance change callback', () => {
    it('calls onBalanceChange with negative delta on spin start', () => {
      const onBalanceChange = vi.fn()
      const initialBalance = 500

      render(<SlotMachine externalBalance={initialBalance} onBalanceChange={onBalanceChange} />)

      const spinButton = screen.getByRole('button', { name: /spin/i })
      fireEvent.click(spinButton)

      // Total bet = 9 lines x 10 SC = 90 SC
      const expectedBet = LINE_MAP.length * DEFAULT_BET_PER_LINE

      // onBalanceChange is called synchronously on spin start (before animation)
      expect(onBalanceChange).toHaveBeenCalledWith(-expectedBet, initialBalance - expectedBet)
    })

    it('does not call onBalanceChange when using internal balance', () => {
      const onBalanceChange = vi.fn()

      // No externalBalance provided
      render(<SlotMachine onBalanceChange={onBalanceChange} />)

      const spinButton = screen.getByRole('button', { name: /spin/i })
      fireEvent.click(spinButton)

      // Fast-forward past spin animation
      vi.advanceTimersByTime(3000)

      // onBalanceChange should not be called for internal balance mode
      expect(onBalanceChange).not.toHaveBeenCalled()
    })
  })

  describe('wallet store integration', () => {
    it('wallet SC balance can be used as external balance', () => {
      const walletSC = useWalletStore.getState().sc

      render(<SlotMachine externalBalance={walletSC} />)

      // Initial wallet SC is 1000
      expect(screen.getByText('1,000')).toBeInTheDocument()
    })

    it('updates display when wallet store changes', () => {
      // Create a component that reads from wallet store
      const { rerender } = render(<SlotMachine externalBalance={500} />)

      expect(screen.getByText('500')).toBeInTheDocument()

      // Simulate wallet update by re-rendering with new balance
      rerender(<SlotMachine externalBalance={1500} />)

      expect(screen.getByText('1,500')).toBeInTheDocument()
    })
  })

  describe('bet calculation with external balance', () => {
    it('calculates total bet correctly with all lines', () => {
      const onBalanceChange = vi.fn()

      render(<SlotMachine externalBalance={1000} onBalanceChange={onBalanceChange} />)

      // Verify total bet display (9 lines x 10 SC = 90 SC)
      const expectedTotal = LINE_MAP.length * DEFAULT_BET_PER_LINE
      expect(screen.getByText(expectedTotal.toLocaleString())).toBeInTheDocument()
    })
  })

  describe('edge cases', () => {
    it('handles zero external balance', () => {
      render(<SlotMachine externalBalance={0} />)

      expect(screen.getByText('0')).toBeInTheDocument()

      const spinButton = screen.getByRole('button', { name: /spin/i })
      expect(spinButton).toBeDisabled()
    })

    it('handles decimal external balance correctly', () => {
      render(<SlotMachine externalBalance={99.99} />)

      expect(screen.getByText('99.99')).toBeInTheDocument()

      // 99.99 is above minimum bet of 90
      const spinButton = screen.getByRole('button', { name: /spin/i })
      expect(spinButton).not.toBeDisabled()
    })

    it('handles very large external balance', () => {
      render(<SlotMachine externalBalance={1000000.5} />)

      // Should format with thousands separator
      expect(screen.getByText('1,000,000.5')).toBeInTheDocument()
    })
  })
})
