import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { DemoTourMenu } from '@/demo-ui/components/layout/DemoTourMenu'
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

describe('DemoTourMenu', () => {
  beforeEach(() => {
    stubPopoverApi()
    stubCompactTopbar()
    window.history.replaceState(null, '', '/')
    useLayoutStore.setState({
      activeMode: 'fe',
      boCategory: 'account',
      rightPanelTab: 'chainoffer',
      showLeftPanel: false,
      showRightPanel: false,
      theme: 'light',
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('does not duplicate the first tour stop when no ordered stop is active', async () => {
    render(<DemoTourMenu compact />)

    fireEvent.click(screen.getByTestId('menu-tour'))

    expect(await screen.findByTestId('tour-start-employee')).toHaveTextContent('Start employee tour')
    expect(screen.queryByTestId('tour-next-stop')).not.toBeInTheDocument()
  })

  it('shows Next stop once an ordered stop is active', async () => {
    useLayoutStore.setState({ showRightPanel: true })

    render(<DemoTourMenu compact />)

    fireEvent.click(screen.getByTestId('menu-tour'))

    expect(await screen.findByTestId('tour-next-stop')).toHaveTextContent('Next stop')
    expect(screen.getByTestId('tour-next-stop')).toHaveTextContent('Step 2 of 18 · BO chain offers')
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
