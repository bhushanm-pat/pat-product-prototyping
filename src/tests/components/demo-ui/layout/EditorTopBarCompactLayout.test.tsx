import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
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

describe('EditorTopBar compact layout', () => {
  beforeEach(() => {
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
    useLayoutStore.setState({
      activeMode: 'fe',
      currentPathname: '/',
      leftPanelTab: 'features',
      rightPanelTab: 'chainoffer',
      showLeftPanel: true,
      showRightPanel: true,
      theme: 'light',
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('keeps fixed compact actions anchored while center menus scroll', () => {
    render(<EditorTopBar />)

    const leftActions = screen.getByTestId('topbar-left-actions')
    const menuActions = screen.getByTestId('topbar-menu-actions')

    expect(leftActions).toHaveClass('flex-1', 'overflow-hidden')
    expect(leftActions).not.toHaveClass('shrink-0')
    expect(menuActions).toHaveClass('flex-1', 'overflow-x-auto', 'scrollbar-none')
    expect(menuActions).not.toHaveClass('shrink-0')
    expect(screen.getByTestId('topbar-right-actions')).toHaveClass('shrink-0')
  })
})
