/**
 * TransactionsPage tests.
 *
 * Verifies logged-in SC-mode transaction history mock renders and switches tabs.
 */

import { fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/app/brands', () => ({
  useBrandSlot: () => {
    return function MockPageShell({ children, title }: { children: ReactNode; title?: string }) {
      return (
        <section data-testid='brand-page-shell'>
          <h1>{title}</h1>
          {children}
        </section>
      )
    }
  },
}))

describe('TransactionsPage', () => {
  it('renders purchase transaction history by default', async () => {
    const { TransactionsPage } = await import('../TransactionsPage')

    render(<TransactionsPage />)

    expect(screen.getByRole('tab', { name: 'My purchases', selected: true })).toBeInTheDocument()
    expect(screen.getByText('Last 30 days')).toBeInTheDocument()
    expect(screen.getByText('130,000 GC + 65 SC bonus')).toBeInTheDocument()
    expect(screen.getByText('$49.99')).toBeInTheDocument()
  })

  it('switches to redemption transaction history', async () => {
    const { TransactionsPage } = await import('../TransactionsPage')

    render(<TransactionsPage />)
    fireEvent.click(screen.getByRole('tab', { name: 'My redemptions' }))

    expect(screen.getByRole('tab', { name: 'My redemptions', selected: true })).toBeInTheDocument()
    expect(screen.getByText('SC 100.00')).toBeInTheDocument()
    expect(screen.getAllByText('ACH bank transfer')).toHaveLength(2)
    expect(screen.queryByText('$49.99')).not.toBeInTheDocument()
  })
})
