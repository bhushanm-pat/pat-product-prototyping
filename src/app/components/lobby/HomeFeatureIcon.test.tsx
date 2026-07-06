import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import type { ReactNode } from 'react'
import { HomeFeatureIcon } from './HomeFeatureIcon'

function MotionWrapper({ children }: { children: ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>
}

function renderIcon(props: Partial<React.ComponentProps<typeof HomeFeatureIcon>> = {}) {
  return render(
    <MotionWrapper>
      <HomeFeatureIcon imageSrc='/assets/images/home-features/Chain Offer.webp' imageAlt='Chain Offer' {...props} />
    </MotionWrapper>,
  )
}

describe('HomeFeatureIcon', () => {
  describe('badge', () => {
    it('renders badge when badge text is numeric zero', () => {
      renderIcon({ badge: { text: 0 } })
      expect(screen.getByText('0')).toBeInTheDocument()
    })

    it('renders badge when text is a non-empty string', () => {
      renderIcon({ badge: { text: 'NEW' } })
      expect(screen.getByText('NEW')).toBeInTheDocument()
    })

    it('does not render badge when badge is undefined', () => {
      renderIcon()
      expect(screen.queryByTestId('home-feature-icon-badge')).not.toBeInTheDocument()
    })

    it('renders badge icon alongside text', () => {
      renderIcon({ badge: { text: '3', icon: '🎁' } })
      expect(screen.getByText('🎁')).toBeInTheDocument()
      expect(screen.getByText('3')).toBeInTheDocument()
    })
  })

  describe('timer', () => {
    it('renders timer text when timerText is provided', () => {
      renderIcon({ timerText: '05:30' })
      expect(screen.getByText('05:30')).toBeInTheDocument()
    })

    it('does not render timer when timerText is absent', () => {
      renderIcon()
      expect(screen.queryByTestId('home-feature-icon-timer')).not.toBeInTheDocument()
    })

    it('hides timer when claimButtonText is provided (claim takes priority)', () => {
      renderIcon({ timerText: '05:30', claimButtonText: 'CLAIM' })
      expect(screen.queryByText('05:30')).not.toBeInTheDocument()
      expect(screen.getByText('CLAIM')).toBeInTheDocument()
    })
  })

  describe('claim button', () => {
    it('renders claim button text', () => {
      renderIcon({ claimButtonText: 'CLAIM' })
      expect(screen.getByText('CLAIM')).toBeInTheDocument()
    })
  })

  describe('progress bar', () => {
    it('renders progress bar when progress is provided', () => {
      renderIcon({ progress: 50 })
      const fill = screen.getByTestId('home-feature-icon-progress-fill')
      expect(fill.style.width).toBe('calc(50% - 2px)')
    })

    it('does not render progress bar when progress is undefined', () => {
      renderIcon()
      expect(screen.queryByTestId('home-feature-icon-progress')).not.toBeInTheDocument()
    })

    it('renders progress bar at 0%', () => {
      renderIcon({ progress: 0 })
      const fill = screen.getByTestId('home-feature-icon-progress-fill')
      expect(fill.style.width).toBe('calc(0% - 2px)')
    })
  })

  describe('click handling', () => {
    it('calls onClick when clicked', () => {
      const onClick = vi.fn()
      renderIcon({ onClick })
      fireEvent.click(screen.getByRole('button'))
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('renders image with correct alt text', () => {
      renderIcon()
      expect(screen.getByAltText('Chain Offer')).toBeInTheDocument()
    })
  })
})
