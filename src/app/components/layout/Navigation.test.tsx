/**
 * Navigation Component Tests
 *
 * Tests actual behavior, not trivial rendering or CSS classes.
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Navigation, type NavigationItem } from './Navigation'

describe('Navigation', () => {
  describe('active state', () => {
    it('sets aria-current="page" on active item', () => {
      const items: NavigationItem[] = [
        { icon: <span>🏠</span>, label: 'Lobby', active: true },
        { icon: <span>🎁</span>, label: 'Promotions' },
      ]
      render(<Navigation items={items} />)

      const activeButton = screen.getByRole('button', { name: 'Lobby' })
      expect(activeButton).toHaveAttribute('aria-current', 'page')
    })

    it('does not set aria-current on inactive items', () => {
      const items: NavigationItem[] = [
        { icon: <span>🏠</span>, label: 'Lobby', active: true },
        { icon: <span>🎁</span>, label: 'Promotions' },
      ]
      render(<Navigation items={items} />)

      const inactiveButton = screen.getByRole('button', { name: 'Promotions' })
      expect(inactiveButton).not.toHaveAttribute('aria-current')
    })
  })

  describe('click handling', () => {
    it('calls onClick when item is clicked', () => {
      const handleClick = vi.fn()
      const items: NavigationItem[] = [{ icon: <span>🏠</span>, label: 'Lobby', onClick: handleClick }]
      render(<Navigation items={items} />)

      fireEvent.click(screen.getByRole('button', { name: 'Lobby' }))
      expect(handleClick).toHaveBeenCalledTimes(1)
    })

    it('handles items without onClick gracefully', () => {
      const items: NavigationItem[] = [{ icon: <span>🏠</span>, label: 'Lobby' }]
      render(<Navigation items={items} />)

      expect(() => {
        fireEvent.click(screen.getByRole('button', { name: 'Lobby' }))
      }).not.toThrow()
    })
  })

  describe('badges', () => {
    it('does not render badge when badge is 0', () => {
      const items: NavigationItem[] = [{ icon: <span>🎁</span>, label: 'Promotions', badge: 0 }]
      render(<Navigation items={items} />)
      expect(screen.queryByText('0')).not.toBeInTheDocument()
    })

    it('truncates badge at 99+', () => {
      const items: NavigationItem[] = [{ icon: <span>🎁</span>, label: 'Promotions', badge: 150 }]
      render(<Navigation items={items} />)
      expect(screen.getByText('99+')).toBeInTheDocument()
    })
  })

  describe('background toggle', () => {
    it('renders SVG background when showBackground is true', () => {
      const items: NavigationItem[] = [{ icon: <span>🏠</span>, label: 'Lobby' }]
      render(<Navigation items={items} showBackground={true} />)
      expect(screen.getByTestId('navigation-background-svg')).toBeInTheDocument()
    })

    it('does not render SVG background when showBackground is false', () => {
      const items: NavigationItem[] = [{ icon: <span>🏠</span>, label: 'Lobby' }]
      render(<Navigation items={items} showBackground={false} />)
      expect(screen.queryByTestId('navigation-background-svg')).not.toBeInTheDocument()
    })
  })
})
