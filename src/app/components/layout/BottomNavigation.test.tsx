/**
 * BottomNavigation Component Tests
 *
 * Tests actual behavior, not trivial rendering or CSS classes.
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BottomNavigation, type BottomNavItem } from './BottomNavigation'

describe('BottomNavigation', () => {
  describe('conditional rendering', () => {
    it('renders nothing when hidden is true', () => {
      const items: BottomNavItem[] = [{ icon: <span>🏠</span>, label: 'Lobby' }]
      render(<BottomNavigation items={items} hidden={true} />)
      expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    })
  })

  describe('active state', () => {
    it('sets aria-current="page" on active item', () => {
      const items: BottomNavItem[] = [
        { icon: <span>🏠</span>, label: 'Lobby', active: true },
        { icon: <span>🎁</span>, label: 'Promotions' },
      ]
      render(<BottomNavigation items={items} />)

      const activeButton = screen.getByRole('button', { name: 'Lobby' })
      expect(activeButton).toHaveAttribute('aria-current', 'page')
    })
  })

  describe('click handling', () => {
    it('calls onClick when button item is clicked', () => {
      const handleClick = vi.fn()
      const items: BottomNavItem[] = [{ icon: <span>🏠</span>, label: 'Lobby', onClick: handleClick }]
      render(<BottomNavigation items={items} />)

      fireEvent.click(screen.getByRole('button', { name: 'Lobby' }))
      expect(handleClick).toHaveBeenCalledTimes(1)
    })

    it('calls onClick when CTA item is clicked', () => {
      const handleClick = vi.fn()
      const items: BottomNavItem[] = [{ type: 'cta', label: 'Get Coins', onClick: handleClick }]
      render(<BottomNavigation items={items} />)

      fireEvent.click(screen.getByRole('button', { name: 'Get Coins' }))
      expect(handleClick).toHaveBeenCalledTimes(1)
    })

    it('calls onClick when burger item is clicked', () => {
      const handleClick = vi.fn()
      const items: BottomNavItem[] = [{ type: 'burger', label: 'Menu', onClick: handleClick }]
      render(<BottomNavigation items={items} />)

      fireEvent.click(screen.getByRole('button', { name: 'Open Menu' }))
      expect(handleClick).toHaveBeenCalledTimes(1)
    })
  })

  describe('badges', () => {
    it('does not render badge when badge is 0', () => {
      const items: BottomNavItem[] = [{ icon: <span>🔔</span>, label: 'Notifications', badge: 0 }]
      render(<BottomNavigation items={items} />)
      expect(screen.queryByText('0')).not.toBeInTheDocument()
    })

    it('truncates badge at 99+', () => {
      const items: BottomNavItem[] = [{ icon: <span>🔔</span>, label: 'Notifications', badge: 150 }]
      render(<BottomNavigation items={items} />)
      expect(screen.getByText('99+')).toBeInTheDocument()
    })
  })

  describe('burger menu accessibility', () => {
    it('sets aria-expanded when active', () => {
      const items: BottomNavItem[] = [{ type: 'burger', label: 'Menu', active: true }]
      render(<BottomNavigation items={items} />)

      const burgerButton = screen.getByRole('button', { name: 'Open Menu' })
      expect(burgerButton).toHaveAttribute('aria-expanded', 'true')
    })
  })
})
