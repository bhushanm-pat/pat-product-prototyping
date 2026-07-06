import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useBrandStore } from '@/app/brands'
import { DEFAULT_DEVICE_ID } from '@/app/data/phoneDevices'
import { FixedWidthSection } from '@/demo-ui/components/sections/FixedWidthSection'
import { useLayoutStore } from '@/stores/layoutStore'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    init: vi.fn(),
    setSoundEnabled: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
  },
}))

describe('FixedWidthSection', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/?w=320&vm=mobile')
    useBrandStore.getState().setBrand('playfame')
    useLayoutStore.setState({
      activeMode: 'fe',
      currentPathname: '/',
      leftPanelTab: 'view',
      rightPanelTab: 'chainoffer',
      selectedDeviceId: DEFAULT_DEVICE_ID,
      selectedFixedWidth: null,
      showLeftPanel: true,
      showRightPanel: true,
      theme: 'light',
      viewportMode: 'device',
    })
  })

  it('selects exact-width review presets as pressed options', () => {
    render(<FixedWidthSection />)

    const fixed375 = screen.getByTestId('fixed-width-option-375')
    expect(fixed375).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(fixed375)

    expect(useLayoutStore.getState()).toMatchObject({
      selectedFixedWidth: 375,
      viewportMode: 'fixedWidth',
    })
    expect(fixed375).toHaveAttribute('aria-pressed', 'true')
    const params = new URLSearchParams(window.location.search)
    expect(params.get('m')).toBe('fe')
    expect(params.get('lp')).toBe('view')
    expect(params.get('rp')).toBe('chainoffer')
    expect(params.get('w')).toBe('375')
    expect(params.get('vm')).toBe('mobile')
  })

  it('canonicalizes exact-width URLs from non-root app routes', () => {
    window.history.replaceState(null, '', '/game/sweet-bonanza?m=fe&lp=view&rp=chainoffer&r=/stale&vm=mobile')
    useLayoutStore.setState({ currentPathname: '/game/sweet-bonanza' })

    render(<FixedWidthSection />)

    fireEvent.click(screen.getByTestId('fixed-width-option-414'))

    const params = new URLSearchParams(window.location.search)
    expect(window.location.pathname).toBe('/')
    expect(params.get('r')).toBe('/game/sweet-bonanza')
    expect(params.get('w')).toBe('414')
    expect(params.get('vm')).toBe('mobile')
  })

  it('tints the selected fixed-width icon for quick visual scanning', () => {
    render(<FixedWidthSection />)

    const fixed375 = screen.getByTestId('fixed-width-option-375')
    const icon = screen.getByTestId('fixed-width-option-375-icon')

    expect(icon).not.toHaveClass('text-accent')

    fireEvent.click(fixed375)

    expect(icon).toHaveClass('text-accent')
  })

  it('falls back to the default fixed width when persisted width is unavailable', () => {
    useLayoutStore.setState({
      selectedFixedWidth: 999,
      viewportMode: 'fixedWidth',
    })

    render(<FixedWidthSection />)

    expect(screen.getByTestId('fixed-width-option-375')).toHaveAttribute('aria-pressed', 'true')
    expect(useLayoutStore.getState()).toMatchObject({
      selectedFixedWidth: 375,
      viewportMode: 'fixedWidth',
    })
  })
})
