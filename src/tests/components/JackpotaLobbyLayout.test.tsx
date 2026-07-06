import { fireEvent, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useBrandStore } from '@/app/brands/brandStore'
import { JackpotaLobbyLayout } from '@/app/brands/jackpota/slots/JackpotaLobbyLayout'
import { useUIStore } from '@/app/stores/core/useUIStore'
import { useInboxStore } from '@/app/stores/features/useInboxStore'
import { renderWithProviders } from '@/tests/test-utils'

interface GameSwimlaneProps {
  title: string
  categoryCode: string
  viewAllText?: string
  viewAllHref?: string
}

vi.mock('@/app/components/lobby/GameSwimlane', () => ({
  GameSwimlane: ({ title, categoryCode, viewAllText, viewAllHref }: GameSwimlaneProps) => (
    <section data-testid={`jackpota-row-${categoryCode}`} aria-label={title}>
      <h2>{title}</h2>
      {viewAllHref ? <a href={viewAllHref}>{viewAllText}</a> : null}
    </section>
  ),
}))

vi.mock('@/app/components/feature-swimlane', () => ({
  FeatureSwimlane: () => (
    <section data-testid='feature-swimlane-section'>
      <div data-testid='feature-icons-container' />
    </section>
  ),
}))

vi.mock('@/app/components/play-pace', () => ({
  PlayPaceCard: () => <section data-testid='mock-play-pace-card'>Play Pace</section>,
}))

vi.mock('@/app/components/style-series', () => ({
  StyleSeriesRail: () => <section data-testid='mock-style-series-rail'>Style Series</section>,
}))

describe('JackpotaLobbyLayout', () => {
  beforeEach(() => {
    useBrandStore.setState({ activeBrandId: 'jackpota' })
    useUIStore.getState().setSidebarOpen(false)
    useInboxStore.setState({ isOpen: false })
  })

  it('renders supplied production banner assets without invented hero copy', () => {
    renderWithProviders(<JackpotaLobbyLayout />)

    const banners = screen.getAllByTestId('jackpota-lobby-banner')
    expect(banners).toHaveLength(5)
    expect(screen.getByAltText('Better Together refer a friend promotion')).toHaveAttribute(
      'src',
      '/assets/images/jackpota/banners/refer-friend.png',
    )
    expect(screen.queryByText('Jackpota Rewards')).not.toBeInTheDocument()
    expect(screen.queryByText('Prize Chest')).not.toBeInTheDocument()
  })

  it('starts visible lobby navigation and rows with production-shaped Jackpota labels', () => {
    renderWithProviders(<JackpotaLobbyLayout />)

    expect(screen.getByTestId('jackpota-header-gift-icon')).toHaveAttribute(
      'src',
      '/assets/images/jackpota/icons/gift_icon_mobile.png',
    )
    expect(screen.getByTestId('jackpota-bottom-gc-icon')).toHaveAttribute(
      'src',
      '/assets/images/jackpota/currencies/gc/coin-single.svg',
    )
    expect(screen.getByTestId('jackpota-bottom-sc-icon')).toHaveAttribute(
      'src',
      '/assets/images/jackpota/currencies/sc/coin-single.svg',
    )

    const categoryLabels = screen
      .getAllByTestId('jackpota-category-navigation-a')
      .slice(0, 3)
      .map((link) => link.textContent.trim())

    expect(categoryLabels).toEqual(['Home', 'For You', 'All Games'])
    expect(screen.getByTestId('jackpota-row-top')).toHaveTextContent('Trending')
    expect(screen.getByTestId('jackpota-row-top')).toHaveTextContent('View all')
    expect(screen.getByTestId('jackpota-row-last_played')).toHaveTextContent('Recently Played')
    expect(screen.getByTestId('mock-play-pace-card')).toBeInTheDocument()
    expect(screen.getByTestId('mock-style-series-rail')).toBeInTheDocument()

    const featureRow = screen.getByTestId('feature-swimlane-section')
    expect(featureRow).toContainElement(screen.getByTestId('feature-icons-container'))
  })

  it('adds Jackpota-only reward drawer entry with local production assets', () => {
    renderWithProviders(<JackpotaLobbyLayout />)

    expect(screen.getByTestId('jackpota-rewards-button-icon')).toHaveAttribute(
      'src',
      '/assets/images/jackpota/rewards/reward.svg',
    )
    expect(screen.getByTestId('jackpota-rewards-button-count')).toHaveTextContent('2')
    expect(screen.queryByRole('dialog', { name: 'My Rewards' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('jackpota-rewards-button'))

    expect(screen.getByTestId('jackpota-reward-drawer')).toHaveClass('jackpota-reward-drawer--open')
    expect(screen.getByRole('dialog', { name: 'My Rewards' })).toBeVisible()
    expect(screen.getByText('No rewards available right now.')).toBeInTheDocument()
    expect(screen.getByTestId('jackpota-reward-drawer-shop')).toHaveTextContent('Get Coins')
  })

  it('opens and closes the Jackpota menu drawer from bottom controls', () => {
    renderWithProviders(<JackpotaLobbyLayout />)

    const menuButton = screen.getByTestId('jackpota-bottom-menu')
    const drawer = screen.getByTestId('jackpota-sidebar-drawer')

    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(drawer).toHaveAttribute('aria-hidden', 'true')
    expect(drawer).not.toHaveClass('jackpota-drawer--open')
    expect(screen.queryByRole('dialog', { name: 'Jackpota menu' })).not.toBeInTheDocument()

    fireEvent.click(menuButton)

    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    expect(drawer).toHaveAttribute('aria-hidden', 'false')
    expect(drawer).toHaveClass('jackpota-drawer--open')
    expect(screen.getByRole('dialog', { name: 'Jackpota menu' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Add to Home' })).toBeDisabled()
    expect(screen.getByRole('link', { name: 'Support' })).toHaveAttribute(
      'href',
      'https://support.jackpota.com/hc/en-us/requests/new',
    )
    expect(screen.getByRole('button', { name: 'My Account' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'New Profile' })).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('jackpota-drawer-close'))

    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(drawer).toHaveAttribute('aria-hidden', 'true')
    expect(drawer).not.toHaveClass('jackpota-drawer--open')
  })

  it('opens the shared notification inbox from the bottom bell', () => {
    renderWithProviders(<JackpotaLobbyLayout />)

    fireEvent.click(screen.getByTestId('jackpota-bottom-notifications'))

    expect(useInboxStore.getState().isOpen).toBe(true)
  })
})
