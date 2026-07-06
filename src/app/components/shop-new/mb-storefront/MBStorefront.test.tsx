import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { getShopNewConfig } from '@/app/data/shopNewData'
import { renderWithProviders } from '@/tests/test-utils'

import { MBStorefront } from './MBStorefront'

describe('MBStorefront', () => {
  it('opens Free SC info from the visible package header control', async () => {
    renderWithProviders(
      <MBStorefront
        config={getShopNewConfig(0)}
        selectedOffer={null}
        onBuy={vi.fn()}
        onSelect={vi.fn()}
        onClearSelection={vi.fn()}
        onSpecialOfferBuy={vi.fn()}
      />,
    )

    const trigger = screen.getByRole('button', { name: /what are free sc/i })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    fireEvent.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'What are Free SC?' })).toBeInTheDocument()
    expect(screen.getByText(/not purchased/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /got it/i }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens legal footer information instead of rendering inert links', async () => {
    renderWithProviders(
      <MBStorefront
        config={getShopNewConfig(0)}
        selectedOffer={null}
        onBuy={vi.fn()}
        onSelect={vi.fn()}
        onClearSelection={vi.fn()}
        onSpecialOfferBuy={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Sweepstakes Rules' }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sweepstake Rules' })).toBeInTheDocument()
    expect(screen.getByText(/No purchase is required/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /got it/i }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })
})
