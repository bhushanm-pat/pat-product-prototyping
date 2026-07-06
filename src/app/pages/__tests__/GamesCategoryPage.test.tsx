/**
 * GamesCategoryPage tests.
 *
 * Verifies games category rendering goes through brand slot resolution.
 */

import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/app/brands', () => ({
  useBrandSlot: () => {
    return function MockGamesCategoryPage() {
      return <div data-testid='brand-games-category-page'>Brand Games Category</div>
    }
  },
}))

describe('GamesCategoryPage', () => {
  it('renders resolved brand games category slot', async () => {
    const { GamesCategoryPage } = await import('../GamesCategoryPage')
    render(<GamesCategoryPage />)

    expect(screen.getByTestId('brand-games-category-page')).toHaveTextContent('Brand Games Category')
  })
})
