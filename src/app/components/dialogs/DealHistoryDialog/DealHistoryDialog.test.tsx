import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { DealPeriod } from '@/app/types/creator'
import { DealHistoryDialog } from './DealHistoryDialog'

vi.mock('@/app/providers')

const activeDeal: DealPeriod = {
  id: 'deal-1',
  startDate: '2026-02-01',
  endDate: null,
  revSharePercent: 15,
  fixedFee: 600,
}

const closedDeal: DealPeriod = {
  id: 'deal-0',
  startDate: '2026-01-01',
  endDate: '2026-01-31',
  revSharePercent: 10,
  fixedFee: 500,
}

describe('DealHistoryDialog', () => {
  describe('empty state', () => {
    it('shows empty-state copy when no periods exist', () => {
      render(<DealHistoryDialog isOpen={true} onClose={() => {}} dealHistory={[]} />)
      expect(screen.getByText('No deal history available.')).toBeInTheDocument()
    })
  })

  describe('data rows', () => {
    it('renders one row per deal period', () => {
      render(<DealHistoryDialog isOpen={true} onClose={() => {}} dealHistory={[activeDeal, closedDeal]} />)
      expect(screen.getByText('15%')).toBeInTheDocument()
      expect(screen.getByText('10%')).toBeInTheDocument()
    })

    it('displays rev share percentage for each period', () => {
      render(<DealHistoryDialog isOpen={true} onClose={() => {}} dealHistory={[activeDeal]} />)
      expect(screen.getByText('15%')).toBeInTheDocument()
    })

    it('displays formatted fixed fee', () => {
      render(<DealHistoryDialog isOpen={true} onClose={() => {}} dealHistory={[activeDeal]} />)
      expect(screen.getByText('$600.00')).toBeInTheDocument()
    })

    it('marks active deal (no endDate) with Current badge', () => {
      render(<DealHistoryDialog isOpen={true} onClose={() => {}} dealHistory={[activeDeal]} />)
      expect(screen.getByText('Current')).toBeInTheDocument()
    })

    it('does not show Current badge for closed deals', () => {
      render(<DealHistoryDialog isOpen={true} onClose={() => {}} dealHistory={[closedDeal]} />)
      expect(screen.queryByText('Current')).not.toBeInTheDocument()
    })

    it('sorts deals by startDate descending (newest first)', () => {
      render(<DealHistoryDialog isOpen={true} onClose={() => {}} dealHistory={[closedDeal, activeDeal]} />)
      // First row should contain the active deal (Feb 2026 > Jan 2026)
      // Active deal has 15% and appears first when sorted by date descending
      const dialog = screen.getByRole('dialog')
      const index15 = dialog.innerHTML.indexOf('15%')
      const index10 = dialog.innerHTML.indexOf('10%')
      expect(index15).toBeLessThan(index10)
    })
  })

  describe('footnote', () => {
    it('shows affiliate-agreement footnote', () => {
      render(<DealHistoryDialog isOpen={true} onClose={() => {}} dealHistory={[]} />)
      expect(
        screen.getByText(
          'Deal history is subject to your affiliate agreement. Contact your account manager for questions.',
        ),
      ).toBeInTheDocument()
    })
  })

  describe('column headers', () => {
    it('shows Period, Rev Share, and Fixed Fee column labels when data exists', () => {
      render(<DealHistoryDialog isOpen={true} onClose={() => {}} dealHistory={[activeDeal]} />)
      expect(screen.getByText('Period')).toBeInTheDocument()
      expect(screen.getByText('Rev Share')).toBeInTheDocument()
      expect(screen.getByText('Fixed Fee')).toBeInTheDocument()
    })

    it('hides column headers when no deal history', () => {
      render(<DealHistoryDialog isOpen={true} onClose={() => {}} dealHistory={[]} />)
      expect(screen.queryByText('Rev Share')).not.toBeInTheDocument()
    })
  })

  describe('visibility', () => {
    it('does not render when isOpen is false', () => {
      render(<DealHistoryDialog isOpen={false} onClose={() => {}} dealHistory={[activeDeal]} />)
      expect(screen.queryByText('Deal History')).not.toBeInTheDocument()
    })
  })
})
