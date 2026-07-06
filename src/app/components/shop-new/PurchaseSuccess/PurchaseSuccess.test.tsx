import { fireEvent, render, screen, within } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { PurchaseSuccess } from './PurchaseSuccess'

vi.mock('motion/react', async () => {
  const actual = await vi.importActual<typeof import('motion/react')>('motion/react')
  return {
    ...actual,
    useReducedMotion: () => true,
  }
})

function renderPurchaseSuccess(ui: ReactNode) {
  return render(
    <LazyMotion features={domAnimation}>
      <div data-app>{ui}</div>
    </LazyMotion>,
  )
}

describe('PurchaseSuccess', () => {
  it('renders the baseline receipt and completes from the configurable continue action', () => {
    const onComplete = vi.fn()

    renderPurchaseSuccess(
      <PurchaseSuccess
        gcAmount={1_500_000}
        scAmount={10}
        freeSpinsAmount={15}
        continueLabel='Back to shop'
        onComplete={onComplete}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Purchase Complete' })).toBeInTheDocument()
    expect(screen.getAllByText('+1,500,000 Gold Coins')).toHaveLength(2)
    expect(screen.getByText('Purchased')).toBeInTheDocument()
    expect(screen.getByText('1,500,000 Gold Coins')).toBeInTheDocument()
    expect(screen.getByText('+10 Free Sweepstake Coins')).toBeInTheDocument()
    expect(screen.getByText('+15 Free SC Spins')).toBeInTheDocument()
    expect(screen.getByText('10 Free SC')).toBeInTheDocument()
    expect(screen.getByText('15 Free SC Spins')).toBeInTheDocument()
    expect(screen.getByText('Status')).toBeInTheDocument()
    expect(screen.getByText('Added to wallet')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Back to shop' }))

    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it('renders Lucky Drop strike details, explainer, and live status copy', () => {
    renderPurchaseSuccess(
      <PurchaseSuccess
        gcAmount={2_000_000}
        scAmount={0}
        onComplete={vi.fn()}
        luckyDrop={{ multiplier: 5, bonusGc: 8_000_000 }}
      />,
    )

    expect(screen.getByTestId('lucky-drop-badge')).toHaveTextContent('LUCKY DROP ×5!')

    const bonusLine = screen.getByTestId('lucky-drop-bonus-line')
    expect(within(bonusLine).getAllByText('+8,000,000 Gold Coins — Lucky Drop')).toHaveLength(2)

    const receiptRow = screen.getByTestId('lucky-drop-receipt-row')
    expect(within(receiptRow).getByText('Lucky Drop (×5)')).toBeInTheDocument()
    expect(within(receiptRow).getByText('+8,000,000 Gold Coins')).toBeInTheDocument()

    expect(screen.getByTestId('lucky-drop-explainer')).toHaveTextContent('1 in 5 packages strikes a Lucky Drop.')
    expect(screen.getByRole('status')).toHaveTextContent('Lucky Drop times 5: 8,000,000 bonus Gold Coins added.')
  })
})
