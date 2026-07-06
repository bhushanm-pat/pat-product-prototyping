/**
 * PromotionsPage Tests
 *
 * Verifies promotions are rendered per brand and navigation works.
 */

import { describe, it, expect, vi, beforeAll } from 'vitest'
import { nth } from '@/tests/setup'
import { screen, fireEvent } from '@testing-library/react'
import { PromotionsPage } from '../PromotionsPage'
import { renderWithProviders } from '@/tests/test-utils'

vi.mock('@/app/providers')

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({}),
  }
})

describe('PromotionsPage', () => {
  // Warm the lazy brand-slot module so Suspense resolves within findBy* timeouts.
  beforeAll(async () => {
    await import('@/app/brands/playfame/slots/PlayFamePromotionsPage')
  })

  it('renders PlayFame featured promotions list', async () => {
    renderWithProviders(<PromotionsPage />)

    expect(await screen.findByText('Welcome Bonus')).toBeInTheDocument()
    expect(screen.getByText('Daily Spin')).toBeInTheDocument()
    expect(screen.getByText('VIP Rewards')).toBeInTheDocument()
    expect(screen.getByText('Refer a Friend')).toBeInTheDocument()
  })

  it('navigates to specific promotion on card click', async () => {
    renderWithProviders(<PromotionsPage />)

    const cards = await screen.findAllByTestId('promotions-offer-card')
    fireEvent.click(nth(cards, 0))

    expect(mockNavigate).toHaveBeenCalledWith('/promotions/welcome-bonus')
  })

  it('shows "All Promotions" heading when no id param', async () => {
    renderWithProviders(<PromotionsPage />)

    expect(await screen.findByText('All Promotions')).toBeInTheDocument()
  })
})
