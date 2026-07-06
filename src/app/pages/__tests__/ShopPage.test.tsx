/**
 * ShopPage Tests
 *
 * Verifies shop renders offers and shows key sections.
 */

import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { ShopPage } from '../ShopPage'
import { renderWithProviders } from '@/tests/test-utils'

vi.mock('@/app/providers')

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useParams: () => ({}),
  }
})

describe('ShopPage', () => {
  it('renders shop tiles with buy buttons', async () => {
    renderWithProviders(<ShopPage />)

    // Shop must render at least the first permanent offer's buy button
    // getAllByRole throws if none found, so reaching the assertion confirms rendering
    const buyButtons = await screen.findAllByRole('button', { name: /\$\d/ })
    expect(buyButtons[0]).toHaveTextContent(/\$\d+\.\d{2}/)
  })

  it('displays special offers section', async () => {
    renderWithProviders(<ShopPage />)

    expect(await screen.findByText('Special Offers')).toBeInTheDocument()
  })

  it('displays legal disclaimer about Gold Coins', async () => {
    renderWithProviders(<ShopPage />)

    expect(await screen.findByText(/Gold Coins are for entertainment purposes only/i)).toBeInTheDocument()
  })
})
