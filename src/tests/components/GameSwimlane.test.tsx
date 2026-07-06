import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { GameSwimlane } from '@/app/components/lobby/GameSwimlane'
import { renderWithProviders } from '@/tests/test-utils'

const products = [
  {
    code: 'demo-game',
    title: 'Demo Game',
    supplierCode: 'demo-supplier',
  },
]

describe('GameSwimlane', () => {
  it('renders the show-all link when a route is provided', () => {
    renderWithProviders(
      <GameSwimlane
        title='New Releases'
        products={products}
        categoryCode='new'
        viewAllText='Show all'
        viewAllHref='/games/slots/newest'
      />,
    )

    expect(screen.getByRole('link', { name: 'Show all' })).toHaveAttribute('href', '/games/slots/newest')
  })

  it('does not render an inert show-all link without a route', () => {
    renderWithProviders(<GameSwimlane title='New Releases' products={products} categoryCode='new' />)

    expect(screen.queryByRole('link', { name: 'View all' })).not.toBeInTheDocument()
  })
})
