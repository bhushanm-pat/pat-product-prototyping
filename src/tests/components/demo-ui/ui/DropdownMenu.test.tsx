import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Button } from '@/demo-ui/components/ui/Button'
import { DropdownMenu } from '@/demo-ui/components/ui/DropdownMenu'
import { useDropdownStore } from '@/demo-ui/stores/dropdownStore'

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

describe('DropdownMenu', () => {
  let matchesSpy: ReturnType<typeof vi.spyOn>
  let originalMatches: (element: HTMLElement, selector: string) => boolean

  beforeEach(() => {
    useDropdownStore.setState({ openDropdownId: null })
    const matchesDescriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'matches')
    const nativeMatches = matchesDescriptor?.value as ((this: HTMLElement, selector: string) => boolean) | undefined
    originalMatches = (element, selector) =>
      nativeMatches === undefined ? false : nativeMatches.call(element, selector)
    matchesSpy = vi.spyOn(HTMLElement.prototype, 'matches').mockImplementation(function matches(selector: string) {
      if (selector === ':popover-open') return this.hasAttribute('data-popover-open')
      return originalMatches(this, selector)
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
  })

  afterEach(() => {
    matchesSpy.mockRestore()
    useDropdownStore.setState({ openDropdownId: null })
    vi.useRealTimers()
  })

  it('opens from keyboard, moves focus through menuitems, and restores trigger focus on Escape', async () => {
    render(
      <DropdownMenu
        id='view-menu'
        trigger={
          <Button data-testid='view-menu-trigger' variant='ghost'>
            View
          </Button>
        }
        items={[
          { checked: true, label: 'Theme', onClick: vi.fn(), 'data-testid': 'theme-item' },
          { label: 'Accent', onClick: vi.fn(), shortcut: 'A', 'data-testid': 'accent-item' },
          {
            label: 'Nested',
            items: [{ label: 'Child', onClick: vi.fn(), 'data-testid': 'child-item' }],
            'data-testid': 'nested-item',
          },
        ]}
      />,
    )

    const trigger = screen.getByTestId('view-menu-trigger')
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu')

    fireEvent.keyDown(trigger, { key: 'ArrowDown' })

    const menu = await screen.findByRole('menu')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(menu).toHaveAttribute('aria-labelledby', 'view-menu-trigger')
    const checkedItem = screen.getByRole('menuitemcheckbox', { name: 'Theme' })
    expect(checkedItem).toHaveAttribute('aria-checked', 'true')
    expect(checkedItem).toHaveAttribute('type', 'button')

    await waitFor(() => {
      expect(checkedItem).toHaveFocus()
    })

    fireEvent.keyDown(menu, { key: 'ArrowDown' })
    expect(screen.getByTestId('accent-item')).toHaveFocus()
    expect(screen.getByText('A')).toHaveClass('ms-4')
    expect(screen.getByText('A')).not.toHaveClass('ml-4')
    expect(screen.getByText('›')).toHaveClass('ms-2')
    expect(screen.getByText('›')).not.toHaveClass('ml-2')

    fireEvent.keyDown(menu, { key: 'End' })
    expect(screen.getByTestId('nested-item')).toHaveFocus()

    fireEvent.keyDown(menu, { key: 'ArrowDown' })
    expect(checkedItem).toHaveFocus()

    fireEvent.keyDown(menu, { key: 'ArrowUp' })
    expect(screen.getByTestId('nested-item')).toHaveFocus()

    fireEvent.keyDown(menu, { key: 'Escape' })
    await waitFor(() => {
      expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    })
    expect(trigger).toHaveFocus()
  })

  it('places menus below the topbar boundary instead of cutting into the toolbar', async () => {
    const rectSpy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function getRect() {
      if (this.getAttribute('data-demo-ui-topbar') === 'true') return domRect({ height: 48, width: 1008, x: 8, y: 8 })
      if (this.getAttribute('data-dropdown-trigger') === 'view-menu') {
        return domRect({ height: 29, width: 30, x: 316, y: 17 })
      }
      if (this.id === 'view-menu') return domRect({ height: 74, width: 180, x: 316, y: 0 })
      return domRect({ height: 0, width: 0, x: 0, y: 0 })
    })

    try {
      render(
        <div data-demo-ui-topbar='true'>
          <DropdownMenu
            id='view-menu'
            trigger={
              <Button data-testid='view-menu-trigger' variant='ghost'>
                View
              </Button>
            }
            items={[{ label: 'Theme', onClick: vi.fn(), 'data-testid': 'theme-item' }]}
          />
        </div>,
      )

      fireEvent.click(screen.getByTestId('view-menu-trigger'))

      await waitFor(() => {
        expect(screen.getByTestId('view-menu-popover')).toHaveStyle({ top: '60px' })
      })
    } finally {
      rectSpy.mockRestore()
    }
  })

  it('renders optional item descriptions without changing undecorated menu rows', async () => {
    render(
      <DropdownMenu
        id='tour-menu'
        trigger={
          <Button data-testid='tour-menu-trigger' variant='ghost'>
            Tour
          </Button>
        }
        items={[
          {
            description: 'Open the matching app simulator and side panels.',
            label: 'Chain offer simulator',
            onClick: vi.fn(),
            'data-testid': 'chain-offer-tour-item',
          },
        ]}
      />,
    )

    fireEvent.click(screen.getByTestId('tour-menu-trigger'))

    const item = await screen.findByTestId('chain-offer-tour-item')
    expect(item).toHaveTextContent('Chain offer simulator')
    expect(item).toHaveTextContent('Open the matching app simulator and side panels.')
    expect(item).toHaveClass('py-2')
  })

  it('filters searchable menu items and restores them after clear', async () => {
    render(
      <DropdownMenu
        id='tour-menu'
        search={{
          ariaLabel: 'Search tour shortcuts',
          autoFocus: true,
          noResultsLabel: 'No shortcuts match.',
          placeholder: 'Search shortcuts',
          testId: 'tour-menu-search',
        }}
        trigger={
          <Button data-testid='tour-menu-trigger' variant='ghost'>
            Tour
          </Button>
        }
        items={[
          { label: 'Chain offer simulator', onClick: vi.fn(), 'data-testid': 'chain-offer-tour-item' },
          { label: 'Tournament instances', onClick: vi.fn(), 'data-testid': 'tournament-tour-item' },
        ]}
      />,
    )

    fireEvent.click(screen.getByTestId('tour-menu-trigger'))
    const searchInput = await screen.findByRole('searchbox', { name: 'Search tour shortcuts' })

    await waitFor(() => {
      expect(searchInput).toHaveFocus()
    })

    fireEvent.change(searchInput, { target: { value: 'tournament' } })

    expect(screen.getByTestId('tournament-tour-item')).toBeInTheDocument()
    expect(screen.queryByTestId('chain-offer-tour-item')).not.toBeInTheDocument()

    fireEvent.change(searchInput, { target: { value: 'missing' } })

    expect(screen.getByTestId('tour-menu-search-empty')).toHaveTextContent('No shortcuts match.')

    fireEvent.click(screen.getByRole('button', { name: 'Clear Search tour shortcuts' }))

    expect(screen.getByTestId('chain-offer-tour-item')).toBeInTheDocument()
    expect(screen.getByTestId('tournament-tour-item')).toBeInTheDocument()
  })

  it('surfaces matching submenu children as direct search results', async () => {
    const childAction = vi.fn()

    render(
      <DropdownMenu
        id='tour-menu'
        search={{
          ariaLabel: 'Search tour shortcuts',
          autoFocus: true,
          noResultsLabel: 'No shortcuts match.',
          placeholder: 'Search shortcuts',
          testId: 'tour-menu-search',
        }}
        trigger={
          <Button data-testid='tour-menu-trigger' variant='ghost'>
            Tour
          </Button>
        }
        items={[
          {
            label: 'Tour path',
            items: [
              { label: '1. Chain offer lab', onClick: vi.fn(), 'data-testid': 'tour-step-chain-offer' },
              { label: '15. Collectibles lab', onClick: childAction, 'data-testid': 'tour-step-collectibles' },
            ],
          },
        ]}
      />,
    )

    fireEvent.click(screen.getByTestId('tour-menu-trigger'))
    fireEvent.change(await screen.findByRole('searchbox', { name: 'Search tour shortcuts' }), {
      target: { value: '15' },
    })

    expect(screen.queryByText('Tour path')).not.toBeInTheDocument()

    const directChild = screen.getByTestId('tour-step-collectibles')
    expect(directChild).toHaveTextContent('15. Collectibles lab')

    fireEvent.click(directChild)

    expect(childAction).toHaveBeenCalledTimes(1)
  })

  it('ignores native popover show races when the element disconnects during updates', async () => {
    const showPopover = vi.fn(() => {
      throw new DOMException('Invalid on disconnected popover elements.', 'InvalidStateError')
    })
    Object.defineProperty(HTMLElement.prototype, 'showPopover', {
      configurable: true,
      value: showPopover,
    })

    render(
      <DropdownMenu
        id='view-menu'
        trigger={
          <Button data-testid='view-menu-trigger' variant='ghost'>
            View
          </Button>
        }
        items={[{ label: 'Theme', onClick: vi.fn(), 'data-testid': 'theme-item' }]}
      />,
    )

    fireEvent.click(screen.getByTestId('view-menu-trigger'))

    await waitFor(() => {
      expect(showPopover).toHaveBeenCalled()
    })
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('does not open disabled submenus on hover', async () => {
    let now = 1_000
    const dateSpy = vi.spyOn(Date, 'now').mockImplementation(() => now)

    try {
      render(
        <DropdownMenu
          id='view-menu'
          trigger={
            <Button data-testid='view-menu-trigger' variant='ghost'>
              View
            </Button>
          }
          items={[
            {
              disabled: true,
              items: [{ label: 'Child', onClick: vi.fn(), 'data-testid': 'child-item' }],
              label: 'Disabled nested',
              'data-testid': 'disabled-nested-item',
            },
          ]}
        />,
      )

      fireEvent.click(screen.getByTestId('view-menu-trigger'))
      const disabledNested = await screen.findByTestId('disabled-nested-item')
      expect(disabledNested).toBeDisabled()

      now = 1_200
      fireEvent.mouseEnter(disabledNested)

      expect(screen.queryByTestId('dropdown-submenu')).not.toBeInTheDocument()
    } finally {
      dateSpy.mockRestore()
    }
  })

  it('clears global open state when an open menu unmounts', async () => {
    const { unmount } = render(
      <DropdownMenu
        id='view-menu'
        trigger={
          <Button data-testid='view-menu-trigger' variant='ghost'>
            View
          </Button>
        }
        items={[{ label: 'Theme', onClick: vi.fn(), 'data-testid': 'theme-item' }]}
      />,
    )

    fireEvent.click(screen.getByTestId('view-menu-trigger'))

    await waitFor(() => {
      expect(useDropdownStore.getState().openDropdownId).toBe('view-menu')
    })

    unmount()

    expect(useDropdownStore.getState().openDropdownId).toBeNull()
  })

  it('supports repeated item labels without React key collisions', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation((message?: unknown, ...args: unknown[]) => {
      if (typeof message === 'string' && message.includes('Encountered two children with the same key')) {
        throw new Error(message)
      }
      console.warn(message, ...args)
    })

    try {
      render(
        <DropdownMenu
          id='duplicate-label-menu'
          trigger={
            <Button data-testid='duplicate-label-trigger' variant='ghost'>
              Scenarios
            </Button>
          }
          items={[
            { label: 'Holiday promo', onClick: vi.fn(), 'data-testid': 'holiday-promo-a' },
            { label: 'Holiday promo', onClick: vi.fn(), 'data-testid': 'holiday-promo-b' },
          ]}
        />,
      )

      fireEvent.click(screen.getByTestId('duplicate-label-trigger'))

      expect(await screen.findByTestId('holiday-promo-a')).toBeInTheDocument()
      expect(screen.getByTestId('holiday-promo-b')).toBeInTheDocument()
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })
})

function domRect({ height, width, x, y }: { height: number; width: number; x: number; y: number }): DOMRect {
  return {
    bottom: y + height,
    height,
    left: x,
    right: x + width,
    toJSON: () => ({}),
    top: y,
    width,
    x,
    y,
  }
}
