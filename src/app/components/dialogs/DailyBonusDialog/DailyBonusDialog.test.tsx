import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { DailyBonusDialogProps } from './DailyBonusDialog'
import { DailyBonusDialog } from './DailyBonusDialog'

vi.mock('@/app/providers')
vi.mock('@/app/brands')

const sevenDayRewards: DailyBonusDialogProps['rewards'] = Array.from({ length: 7 }, (_, i) => ({
  day: i + 1,
  type: 'GC' as const,
  amount: (i + 1) * 1000,
  claimed: i < 3,
  isToday: i === 3,
  isLocked: i > 3,
}))

function renderDialog(overrides: Partial<DailyBonusDialogProps> = {}) {
  return render(
    <DailyBonusDialog
      isOpen={true}
      onClose={vi.fn()}
      currentStreak={3}
      rewards={sevenDayRewards}
      onClaim={vi.fn()}
      canClaim={true}
      {...overrides}
    />,
  )
}

describe('DailyBonusDialog', () => {
  describe('rendering', () => {
    it('renders "Daily Rewards" title', () => {
      renderDialog()
      expect(screen.getByText('Daily Rewards')).toBeInTheDocument()
    })

    it('renders day labels for reward cards', () => {
      renderDialog()
      expect(screen.getByText('Day 1')).toBeInTheDocument()
      expect(screen.getByText('Day 7')).toBeInTheDocument()
    })

    it('labels claimed rewards with text instead of icon-only status', () => {
      renderDialog()
      expect(screen.getAllByText('Done')).toHaveLength(3)
    })

    it('does not render when isOpen is false', () => {
      renderDialog({ isOpen: false })
      expect(screen.queryByText('Daily Rewards')).not.toBeInTheDocument()
    })
  })

  describe('claim button', () => {
    it('does not show claim action when canClaim is false', () => {
      renderDialog({ canClaim: false })
      expect(screen.queryByText('Tap to collect your daily reward!')).not.toBeInTheDocument()
    })

    it('shows "Tap to collect" hint when canClaim is true and today reward exists', () => {
      renderDialog({ canClaim: true })
      expect(screen.getByText('Tap to collect your daily reward!')).toBeInTheDocument()
    })

    it('calls onClaim when a claimable reward card is tapped', () => {
      const onClaim = vi.fn()
      renderDialog({ onClaim, canClaim: true })

      // Day 4 is "isToday" and unclaimed — the Claim Now button should be rendered
      const claimButton = screen.getByTestId('daily-bonus-dialog-claim')
      fireEvent.click(claimButton)
      expect(onClaim).toHaveBeenCalledTimes(1)
    })
  })

  describe('terms footer', () => {
    it('displays age restriction notice', () => {
      renderDialog()
      expect(screen.getByText(/Must be 18\+/)).toBeInTheDocument()
    })

    it('displays consecutive days notice', () => {
      renderDialog()
      expect(screen.getByText(/collected on consecutive days/)).toBeInTheDocument()
    })

    it('links to brand-specific terms', () => {
      renderDialog()
      const termsLink = screen.getByText('Terms of Service')
      expect(termsLink).toHaveAttribute('href', 'https://playfame.com/terms')
    })

    it('links to brand-specific sweepstakes rules', () => {
      renderDialog()
      const rulesLink = screen.getByText('Sweepstakes Rules')
      expect(rulesLink).toHaveAttribute('href', 'https://playfame.com/sweepstakes-rules')
    })
  })

  describe('SC bonus safety', () => {
    it('does not inject hardcoded SC bonus into final reward card', () => {
      renderDialog({
        rewards: [{ day: 1, type: 'GC', amount: 5000, claimed: false, isToday: false, isLocked: false }],
      })
      expect(screen.queryByText(/\+\s*SC/i)).toBeNull()
    })
  })
})
