import { fireEvent, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useBrandStore } from '@/app/brands/brandStore'
import { AceLobbyLayout } from '@/app/brands/ace/slots/AceLobbyLayout'
import { SpindooLobbyLayout } from '@/app/brands/spindoo/slots/SpindooLobbyLayout'
import { useUIStore } from '@/app/stores/core/useUIStore'
import { renderWithProviders } from '@/tests/test-utils'

interface GameSwimlaneProps {
  title: string
  categoryCode: string
}

vi.mock('@/app/components/lobby/GameSwimlane', () => ({
  GameSwimlane: ({ title, categoryCode }: GameSwimlaneProps) => (
    <section data-testid={`b2-row-${categoryCode}`} aria-label={title}>
      {title}
    </section>
  ),
}))

vi.mock('@/app/components/play-pace', () => ({
  PlayPaceCard: () => <section data-testid='mock-play-pace-card'>Play Pace</section>,
}))

vi.mock('@/app/components/return-ticket', () => ({
  ReturnTicketCard: () => <section data-testid='mock-return-ticket-card'>Return Ticket</section>,
}))

vi.mock('@/app/components/style-series', () => ({
  StyleSeriesPromoCard: () => <section data-testid='mock-style-series-promo'>Style Series promo</section>,
  StyleSeriesRail: () => <section data-testid='mock-style-series-rail'>Style Series</section>,
}))

vi.mock('@/app/components/last-game-reentry', () => ({
  LastGameReentryCard: () => <section data-testid='mock-last-game-reentry'>Last game</section>,
}))

vi.mock('@/app/components/favorite-hotlist', () => ({
  FavoriteHotlist: () => <section data-testid='mock-favorite-hotlist'>Favorite hotlist</section>,
}))

vi.mock('@/app/components/feature-swimlane', () => ({
  FeatureSwimlane: () => <section data-testid='feature-swimlane-section'>Feature swimlane</section>,
}))

describe('B2 brand lobby feature parity', () => {
  beforeEach(() => {
    useBrandStore.setState({ activeBrandId: 'ace' })
    useUIStore.getState().setSidebarOpen(false)
  })

  it.each([
    { brandId: 'ace' as const, render: () => <AceLobbyLayout /> },
    { brandId: 'spindoo' as const, render: () => <SpindooLobbyLayout /> },
  ])('renders prototype cards and the feature swimlane launcher row for $brandId', ({ brandId, render }) => {
    useBrandStore.setState({ activeBrandId: brandId })

    renderWithProviders(render())

    expect(screen.getByTestId('mock-play-pace-card')).toBeInTheDocument()
    expect(screen.getByTestId('mock-return-ticket-card')).toBeInTheDocument()
    expect(screen.getByTestId('mock-style-series-rail')).toBeInTheDocument()
    expect(screen.getByTestId('feature-swimlane-section')).toBeInTheDocument()
  })

  it.each([
    {
      brandId: 'ace' as const,
      label: 'Ace',
      render: () => <AceLobbyLayout />,
      testIdPrefix: 'ace',
      supportHref: 'https://support.ace.com/hc/en-us/requests/new',
    },
    {
      brandId: 'spindoo' as const,
      label: 'Spindoo',
      render: () => <SpindooLobbyLayout />,
      testIdPrefix: 'spindoo',
      supportHref: 'https://support.spindoo.us/hc/en-us/requests/new',
    },
  ])(
    'opens and hides the $brandId drawer with dialog semantics and current profile links',
    ({ brandId, label, render, testIdPrefix, supportHref }) => {
      useBrandStore.setState({ activeBrandId: brandId })

      renderWithProviders(render())

      const menuButton = screen.getByTestId(`${testIdPrefix}-bottom-menu`)
      const drawer = screen.getByTestId(`${testIdPrefix}-drawer`)

      expect(menuButton).toHaveAttribute('aria-expanded', 'false')
      expect(drawer).toHaveAttribute('aria-hidden', 'true')
      expect(screen.queryByRole('dialog', { name: `${label} menu` })).not.toBeInTheDocument()

      fireEvent.click(menuButton)

      expect(menuButton).toHaveAttribute('aria-expanded', 'true')
      expect(drawer).toHaveAttribute('aria-hidden', 'false')
      expect(screen.getByRole('dialog', { name: `${label} menu` })).toBeVisible()
      expect(screen.getByTestId(`${testIdPrefix}-drawer-link-profile`)).toHaveAttribute('href', '/my-profile')
      expect(screen.getByTestId(`${testIdPrefix}-drawer-link-new-profile`)).toHaveAttribute('href', '/new-profile')
      expect(screen.getByTestId(`${testIdPrefix}-drawer-link-support`)).toHaveAttribute('href', supportHref)
    },
  )
})
