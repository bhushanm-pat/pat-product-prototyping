import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useBrandStore } from '@/app/brands'
import { DEFAULT_DEVICE_ID } from '@/app/data/phoneDevices'
import { ViewTab } from '@/demo-ui/components/sections/ViewTab'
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

describe('ViewTab', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.replaceState(null, '', '/')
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

  it('falls back to mobile controls when desktop preview is active on an unsupported route', () => {
    useLayoutStore.setState({
      currentPathname: '/',
      selectedFixedWidth: null,
      viewportMode: 'desktopPreview',
    })

    render(<ViewTab />)

    expect(screen.queryByTestId('preview-mode-toggle')).not.toBeInTheDocument()
    expect(screen.getByTestId('phone-size-section')).toBeInTheDocument()
    expect(screen.getByTestId('fixed-width-section')).toBeInTheDocument()
    expect(useLayoutStore.getState()).toMatchObject({
      selectedDeviceId: DEFAULT_DEVICE_ID,
      selectedFixedWidth: null,
      viewportMode: 'device',
    })
  })

  it('keeps mobile sizing controls hidden when desktop preview is supported and active', () => {
    useLayoutStore.setState({
      currentPathname: '/new-profile',
      viewportMode: 'desktopPreview',
    })

    render(<ViewTab />)

    expect(screen.getByRole('radio', { name: 'Desktop' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.queryByTestId('phone-size-section')).not.toBeInTheDocument()
    expect(screen.queryByTestId('fixed-width-section')).not.toBeInTheDocument()
  })

  it('returns from desktop preview to the previous phone device sizing mode', () => {
    useLayoutStore.setState({
      currentPathname: '/new-profile',
      selectedDeviceId: 'iphone-se',
      selectedFixedWidth: null,
      viewportMode: 'device',
    })

    render(<ViewTab />)

    fireEvent.click(screen.getByRole('radio', { name: 'Desktop' }))
    expect(useLayoutStore.getState().viewportMode).toBe('desktopPreview')

    fireEvent.click(screen.getByRole('radio', { name: 'Mobile' }))

    expect(useLayoutStore.getState()).toMatchObject({
      selectedDeviceId: 'iphone-se',
      selectedFixedWidth: null,
      viewportMode: 'device',
    })
    expect(screen.getByTestId('phone-option-iphone-se')).toHaveAttribute('aria-pressed', 'true')
  })

  it('returns from desktop preview to the previous fixed width sizing mode', () => {
    window.history.replaceState(null, '', '/?w=414&vm=mobile')
    useLayoutStore.setState({
      currentPathname: '/new-profile',
      selectedFixedWidth: 414,
      viewportMode: 'fixedWidth',
    })

    render(<ViewTab />)

    fireEvent.click(screen.getByRole('radio', { name: 'Desktop' }))
    expect(useLayoutStore.getState().viewportMode).toBe('desktopPreview')
    let params = new URLSearchParams(window.location.search)
    expect(params.get('vm')).toBe('desktop')
    expect(params.get('w')).toBeNull()

    fireEvent.click(screen.getByRole('radio', { name: 'Mobile' }))

    expect(useLayoutStore.getState()).toMatchObject({
      selectedFixedWidth: 414,
      viewportMode: 'fixedWidth',
    })
    expect(screen.getByTestId('fixed-width-option-414')).toHaveAttribute('aria-pressed', 'true')
    params = new URLSearchParams(window.location.search)
    expect(params.get('w')).toBe('414')
    expect(params.get('vm')).toBe('mobile')
  })

  it('canonicalizes desktop preview URLs from supported app routes', () => {
    window.history.replaceState(null, '', '/new-profile?m=fe&lp=view&rp=chainoffer&w=414&vm=mobile')
    useLayoutStore.setState({
      currentPathname: '/new-profile',
      selectedFixedWidth: 414,
      viewportMode: 'fixedWidth',
    })

    render(<ViewTab />)

    fireEvent.click(screen.getByRole('radio', { name: 'Desktop' }))

    const params = new URLSearchParams(window.location.search)
    expect(window.location.pathname).toBe('/')
    expect(params.get('m')).toBe('fe')
    expect(params.get('lp')).toBe('view')
    expect(params.get('rp')).toBe('chainoffer')
    expect(params.get('r')).toBe('/new-profile')
    expect(params.get('vm')).toBe('desktop')
    expect(params.get('w')).toBeNull()
  })
})
