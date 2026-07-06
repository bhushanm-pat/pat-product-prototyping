import { act, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EditorLayout } from '@/demo-ui/components/layout/EditorLayout'
import { useLayoutStore } from '@/stores/layoutStore'

vi.mock('@/demo-ui/components/layout/EditorTopBar', () => ({
  EditorTopBar: () => <div data-testid='mock-top-bar' />,
}))

vi.mock('@/demo-ui/components/layout/EditorLeftPanel', () => ({
  EditorLeftPanel: () => <div data-testid='left-panel-content' />,
}))

vi.mock('@/demo-ui/components/layout/EditorRightPanel', () => ({
  EditorRightPanel: () => <div data-testid='right-panel-content' />,
}))

vi.mock('@/backoffice/components/layout/BackofficeContainer', () => ({
  BackofficeContainer: () => <div data-testid='bo-gaming' />,
}))

vi.mock('@/backoffice/components/layout/AccountContainer', () => ({
  AccountContainer: () => <div data-testid='bo-account' />,
}))

vi.mock('@/backoffice/components/layout/PaymentContainer', () => ({
  PaymentContainer: () => <div data-testid='bo-payment' />,
}))

describe('EditorLayout', () => {
  beforeEach(() => {
    useLayoutStore.setState({
      showLeftPanel: true,
      showRightPanel: false,
      activeMode: 'fe',
      boCategory: 'account',
      theme: 'light',
      accent: 'magenta',
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('collapses both side editors in BO without losing FE panel preferences', async () => {
    render(
      <EditorLayout>
        <div data-testid='playfame-content' />
      </EditorLayout>,
    )

    expect(screen.getByTestId('left-panel-content')).toBeInTheDocument()
    expect(screen.queryByTestId('right-panel-content')).not.toBeInTheDocument()

    act(() => {
      useLayoutStore.getState().setActiveMode('bo')
    })

    expect(screen.queryByTestId('left-panel-content')).not.toBeInTheDocument()
    expect(screen.queryByTestId('right-panel-content')).not.toBeInTheDocument()
    expect(await screen.findByTestId('bo-account')).toBeInTheDocument()
    expect(useLayoutStore.getState().showLeftPanel).toBe(true)
    expect(useLayoutStore.getState().showRightPanel).toBe(false)

    act(() => {
      useLayoutStore.getState().setActiveMode('fe')
    })

    expect(screen.getByTestId('left-panel-content')).toBeInTheDocument()
    expect(screen.queryByTestId('right-panel-content')).not.toBeInTheDocument()
  })

  it('keeps frontend side panels mutually exclusive in compact layout', async () => {
    stubEditorLayoutMediaQuery(true)
    useLayoutStore.setState({
      activeMode: 'fe',
      showLeftPanel: true,
      showRightPanel: true,
    })

    render(
      <EditorLayout>
        <div data-testid='playfame-content' />
      </EditorLayout>,
    )

    await waitFor(() => {
      expect(screen.queryByTestId('left-panel-content')).not.toBeInTheDocument()
    })
    expect(screen.getByTestId('right-panel-content')).toBeInTheDocument()
    expect(useLayoutStore.getState()).toMatchObject({
      showLeftPanel: false,
      showRightPanel: true,
    })
  })

  it.each([
    ['account', 'bo-account'],
    ['payment', 'bo-payment'],
    ['gaming-features', 'bo-gaming'],
  ] as const)('renders the lazy %s backoffice category container', async (boCategory, testId) => {
    useLayoutStore.setState({
      activeMode: 'bo',
      boCategory,
    })

    render(
      <EditorLayout>
        <div data-testid='playfame-content' />
      </EditorLayout>,
    )

    expect(screen.queryByTestId('playfame-content')).not.toBeInTheDocument()
    expect(await screen.findByTestId(testId)).toBeInTheDocument()
  })

  it('falls back when persisted BO category is unavailable', async () => {
    useLayoutStore.setState({
      activeMode: 'bo',
      boCategory: 'removed-category' as never,
    })

    render(
      <EditorLayout>
        <div data-testid='playfame-content' />
      </EditorLayout>,
    )

    expect(await screen.findByTestId('bo-account')).toBeInTheDocument()
    expect(useLayoutStore.getState().boCategory).toBe('account')
  })
})

function stubEditorLayoutMediaQuery(isCompact: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      addEventListener: vi.fn(),
      addListener: vi.fn(),
      dispatchEvent: vi.fn(),
      matches: query === '(max-width: 920px)' ? isCompact : false,
      media: query,
      removeEventListener: vi.fn(),
      removeListener: vi.fn(),
    })),
  )
}
