import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { EditorTopBar } from '@/demo-ui/components/layout/EditorTopBar'
import { useLayoutStore } from '@/stores/layoutStore'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    init: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    playSwish: vi.fn(),
    setSoundEnabled: vi.fn(),
  },
}))

vi.mock('@/app/hooks/auto-init/useAutoInitOffers', () => ({
  reinitializePresets: vi.fn(),
}))

describe('EditorTopBar view menu', () => {
  beforeEach(() => {
    stubPopoverApi()
    stubCompactTopbar()
    window.history.replaceState(null, '', '/')
    useLayoutStore.setState({
      accent: 'magenta',
      activeMode: 'fe',
      boCategory: 'account',
      currentPathname: '/',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      showLeftPanel: false,
      showRightPanel: true,
      theme: 'light',
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('marks and restores controls and simulator panel views', async () => {
    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-view'))
    expect(await screen.findByTestId('view-layout-presentation')).toHaveAttribute('aria-checked', 'false')
    expect(screen.queryByTestId('view-layout-workbench')).not.toBeInTheDocument()
    expect(await screen.findByTestId('view-layout-controls')).toHaveAttribute('aria-checked', 'false')
    expect(await screen.findByTestId('view-layout-simulator')).toHaveAttribute('aria-checked', 'true')

    fireEvent.click(screen.getByTestId('view-layout-controls'))

    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(false)
    expect(window.location.search).toBe('?m=fe&lp=features&rp=0&t=l')

    fireEvent.click(screen.getByTestId('menu-view'))
    expect(await screen.findByTestId('view-layout-controls')).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(screen.getByTestId('view-layout-simulator'))

    expect(useLayoutStore.getState().showLeftPanel).toBe(false)
    expect(useLayoutStore.getState().showRightPanel).toBe(true)
    expect(window.location.search).toBe('?m=fe&lp=0&rp=chainoffer&t=l')
  })

  it('marks simulator-only and workbench states on desktop', async () => {
    stubDesktopTopbar()

    render(<EditorTopBar />)

    fireEvent.click(screen.getByTestId('menu-view'))
    expect(await screen.findByTestId('view-layout-controls')).toHaveAttribute('aria-checked', 'false')
    expect(await screen.findByTestId('view-layout-simulator')).toHaveAttribute('aria-checked', 'true')
    expect(await screen.findByTestId('view-layout-workbench')).toHaveAttribute('aria-checked', 'false')

    fireEvent.click(screen.getByTestId('view-layout-workbench'))

    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(true)
    expect(window.location.search).toBe('?m=fe&lp=features&rp=chainoffer&t=l')
  })
})

function stubCompactTopbar(): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      addEventListener: vi.fn(),
      addListener: vi.fn(),
      dispatchEvent: vi.fn(),
      matches: query === '(max-width: 920px)',
      media: query,
      removeEventListener: vi.fn(),
      removeListener: vi.fn(),
    })),
  )
}

function stubDesktopTopbar(): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      addEventListener: vi.fn(),
      addListener: vi.fn(),
      dispatchEvent: vi.fn(),
      matches: query === '(min-width: 768px)',
      media: query,
      removeEventListener: vi.fn(),
      removeListener: vi.fn(),
    })),
  )
}

function stubPopoverApi(): void {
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
