import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { getShopNewConfig } from '@/app/data/shopNewData'
import { renderWithProviders } from '@/tests/test-utils'

import { SharedStorefront } from './SharedStorefront'

describe('SharedStorefront', () => {
  it('renders configured value bundles for shared brand shops', () => {
    renderWithProviders(
      <SharedStorefront
        config={getShopNewConfig(0)}
        selectedOffer={null}
        onBuy={vi.fn()}
        onSelect={vi.fn()}
        onClearSelection={vi.fn()}
        onSpecialOfferBuy={vi.fn()}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Value Bundles' })).toBeInTheDocument()
    expect(screen.getByText('Free SC Spins Bundle')).toBeInTheDocument()
    expect(screen.getByText('Card Collector Bundle')).toBeInTheDocument()
  })

  it('opens legal footer information instead of rendering inert links', async () => {
    renderWithProviders(
      <SharedStorefront
        config={getShopNewConfig(0)}
        selectedOffer={null}
        onBuy={vi.fn()}
        onSelect={vi.fn()}
        onClearSelection={vi.fn()}
        onSpecialOfferBuy={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Terms of Service' }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Terms of Service' })).toBeInTheDocument()
    expect(screen.getByText(/Gold Coins are for entertainment play/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /got it/i }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })
})
