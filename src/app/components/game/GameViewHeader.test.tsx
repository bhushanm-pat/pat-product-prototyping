/**
 * GameViewHeader Component Tests
 *
 * Tests behavior: menu expand/collapse, click handlers, logo navigation, accessibility.
 * CSS class assertions removed — they test implementation, not behavior.
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { BrandProvider } from '@/app/brands'
import { GameViewHeader } from './GameViewHeader'

const renderWithRouter = (ui: React.ReactElement) => {
  return render(
    <MemoryRouter>
      <BrandProvider>{ui}</BrandProvider>
    </MemoryRouter>,
  )
}

describe('GameViewHeader', () => {
  describe('core rendering', () => {
    it('renders header, logo, Get Coins button, and loyalty icon', () => {
      renderWithRouter(<GameViewHeader />)

      expect(screen.getByRole('banner')).toBeInTheDocument()
      expect(screen.getByAltText('PlayFame')).toBeInTheDocument() // Default brand is PlayFame
      expect(screen.getByRole('button', { name: /get coins/i })).toBeInTheDocument()
      expect(screen.getByAltText('Loyalty Level')).toBeInTheDocument()
    })

    it('logo links to home page', () => {
      renderWithRouter(<GameViewHeader />)
      const logoLink = screen.getByRole('link', { name: 'PlayFame' })
      expect(logoLink).toHaveAttribute('href', '/')
    })

    it('renders circular progress ring SVG for loyalty icon', () => {
      renderWithRouter(<GameViewHeader />)
      expect(screen.getByRole('img', { name: 'Loyalty Level' })).toBeInTheDocument()
    })

    it('header has fixed 48px height matching native screenHeaderHeight', () => {
      renderWithRouter(<GameViewHeader />)
      expect(screen.getByRole('banner').getAttribute('style')).toContain('height: 48px')
    })
  })

  describe('expandable menu', () => {
    it('starts closed', () => {
      renderWithRouter(<GameViewHeader />)
      expect(screen.getByRole('button', { name: /open menu/i })).toBeInTheDocument()
    })

    it('opens and shows navigation items when toggle is clicked', () => {
      renderWithRouter(<GameViewHeader />)
      fireEvent.click(screen.getByRole('button', { name: /open menu/i }))

      expect(screen.getByRole('button', { name: /close menu/i })).toBeInTheDocument()
      expect(screen.getByText('Back')).toBeInTheDocument()
      expect(screen.getByText('Favourites')).toBeInTheDocument()
      expect(screen.getByText('Search')).toBeInTheDocument()
      expect(screen.getByText('Home')).toBeInTheDocument()
    })

    it('closes when close button is clicked', () => {
      renderWithRouter(<GameViewHeader />)
      fireEvent.click(screen.getByRole('button', { name: /open menu/i }))
      fireEvent.click(screen.getByRole('button', { name: /close menu/i }))
      expect(screen.getByRole('button', { name: /open menu/i })).toBeInTheDocument()
    })

    it('closes when the click-outside overlay is clicked', () => {
      renderWithRouter(<GameViewHeader />)
      fireEvent.click(screen.getByRole('button', { name: /open menu/i }))
      fireEvent.click(screen.getByTestId('game-view-header-menu-open'))

      expect(screen.getByRole('button', { name: /open menu/i })).toBeInTheDocument()
      expect(screen.queryByText('Back')).not.toBeInTheDocument()
    })

    it('toggles aria-expanded between open and closed states', () => {
      renderWithRouter(<GameViewHeader />)
      const menuButton = screen.getByRole('button', { name: /open menu/i })
      expect(menuButton).toHaveAttribute('aria-expanded', 'false')

      fireEvent.click(menuButton)
      expect(screen.getByRole('button', { name: /close menu/i })).toHaveAttribute('aria-expanded', 'true')
    })
  })

  describe('click handlers', () => {
    it('fires onLoyaltyClick when loyalty icon is clicked', () => {
      const onLoyaltyClick = vi.fn()
      renderWithRouter(<GameViewHeader onLoyaltyClick={onLoyaltyClick} />)

      fireEvent.click(screen.getByRole('button', { name: 'Loyalty Level' }))
      expect(onLoyaltyClick).toHaveBeenCalledTimes(1)
    })

    it('Get Coins button has type="button" to prevent form submission', () => {
      renderWithRouter(<GameViewHeader />)
      expect(screen.getByRole('button', { name: /get coins/i })).toHaveAttribute('type', 'button')
    })
  })

  describe('accessibility', () => {
    it('menu button has descriptive aria-label in both states', () => {
      renderWithRouter(<GameViewHeader />)
      expect(screen.getByRole('button', { name: /open menu/i })).toHaveAttribute('aria-label', 'Open menu')

      fireEvent.click(screen.getByRole('button', { name: /open menu/i }))
      expect(screen.getByRole('button', { name: /close menu/i })).toHaveAttribute('aria-label', 'Close menu')
    })

    it('no buttons are excluded from tab order', () => {
      renderWithRouter(<GameViewHeader />)
      screen.getAllByRole('button').forEach((button) => {
        expect(button).not.toHaveAttribute('tabindex', '-1')
      })
    })
  })
})
