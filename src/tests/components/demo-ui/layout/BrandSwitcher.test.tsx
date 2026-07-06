import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useBrandStore, type BrandId } from '@/app/brands'
import { BrandSwitcher } from '@/demo-ui/components/layout/BrandSwitcher'
import { useLayoutStore } from '@/stores/layoutStore'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    playSwish: vi.fn(),
    init: vi.fn(),
    setSoundEnabled: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
  },
}))

describe('BrandSwitcher', () => {
  beforeEach(() => {
    stubPopoverApi()
    window.history.replaceState(null, '', '/')
    useBrandStore.setState({ activeBrandId: 'playfame' })
    useLayoutStore.setState({
      activeMode: 'fe',
      currentPathname: '/',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      showLeftPanel: true,
      showRightPanel: true,
      theme: 'light',
      viewportMode: 'device',
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('labels the trigger by purpose and current brand', () => {
    render(<BrandSwitcher />)

    expect(screen.getByRole('button', { name: 'Switch brand, current PlayFame' })).toBeInTheDocument()
  })

  it('falls back to the default brand when persisted brand id is unavailable', async () => {
    useBrandStore.setState({ activeBrandId: 'missing-brand' as BrandId })

    render(<BrandSwitcher />)

    expect(screen.getByRole('button', { name: 'Switch brand, current PlayFame' })).toBeInTheDocument()

    await waitFor(() => {
      expect(useBrandStore.getState().activeBrandId).toBe('playfame')
    })
  })

  it('writes selected brand to the share URL without dropping existing params', async () => {
    window.history.replaceState(null, '', '/?m=fe&rp=chainoffer')

    render(<BrandSwitcher />)

    fireEvent.click(screen.getByTestId('brand-switcher'))
    fireEvent.click(await screen.findByTestId('brand-item-megabonanza'))

    expect(useBrandStore.getState().activeBrandId).toBe('megabonanza')
    const params = new URLSearchParams(window.location.search)
    expect(window.location.pathname).toBe('/')
    expect(params.get('b')).toBe('megabonanza')
    expect(params.get('m')).toBe('fe')
    expect(params.get('lp')).toBe('features')
    expect(params.get('rp')).toBe('chainoffer')
    expect(params.get('t')).toBe('l')
    expect(params.get('vm')).toBe('mobile')
  })

  it('canonicalizes selected brand URLs from non-root app routes', async () => {
    window.history.replaceState(null, '', '/game/sweet-bonanza?m=fe&lp=features&rp=chainoffer&r=/stale&vm=mobile')
    useLayoutStore.setState({ currentPathname: '/game/sweet-bonanza' })

    render(<BrandSwitcher />)

    fireEvent.click(screen.getByTestId('brand-switcher'))
    fireEvent.click(await screen.findByTestId('brand-item-megabonanza'))

    const params = new URLSearchParams(window.location.search)
    expect(useBrandStore.getState().activeBrandId).toBe('megabonanza')
    expect(window.location.pathname).toBe('/')
    expect(params.get('b')).toBe('megabonanza')
    expect(params.get('m')).toBe('fe')
    expect(params.get('lp')).toBe('features')
    expect(params.get('rp')).toBe('chainoffer')
    expect(params.get('r')).toBe('/game/sweet-bonanza')
    expect(params.get('vm')).toBe('mobile')
  })
})

function stubPopoverApi() {
  const nativeMatches = Object.getOwnPropertyDescriptor(Element.prototype, 'matches')?.value as
    ((this: Element, selectors: string) => boolean) | undefined

  Object.defineProperty(HTMLElement.prototype, 'matches', {
    configurable: true,
    value(this: HTMLElement, selector: string) {
      if (selector === ':popover-open') return this.hasAttribute('data-popover-open')
      return nativeMatches?.call(this, selector) ?? false
    },
  })
  Object.defineProperty(HTMLElement.prototype, 'showPopover', {
    configurable: true,
    value(this: HTMLElement) {
      this.setAttribute('data-popover-open', 'true')
    },
  })
  Object.defineProperty(HTMLElement.prototype, 'hidePopover', {
    configurable: true,
    value(this: HTMLElement) {
      this.removeAttribute('data-popover-open')
    },
  })
}
