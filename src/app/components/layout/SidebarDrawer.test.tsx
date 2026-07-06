import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ComponentType } from 'react'

const mocks = vi.hoisted(() => ({
  hasCreators: true,
  isOpen: true,
  setOpen: vi.fn(),
}))

vi.mock('@/app/brands', () => ({
  useBrand: () => ({
    id: mocks.hasCreators ? 'playfame' : 'spindoo',
    label: mocks.hasCreators ? 'PlayFame' : 'Spindoo',
    logo: '/assets/images/mock-logo.webp',
    themeClass: mocks.hasCreators ? 'playfame' : 'spindoo',
    features: mocks.hasCreators ? {} : { 'creators-swimlane': false },
  }),
  useIsFeatureAvailable: (featureId: string) => (featureId === 'creators-swimlane' ? mocks.hasCreators : true),
}))

vi.mock('@/app/stores/core/useUIStore', () => ({
  useSidebarState: () => ({
    isOpen: mocks.isOpen,
    setOpen: mocks.setOpen,
  }),
}))

vi.mock('@/app/components/layout/BalanceBlock', () => ({
  BalanceBlock: () => <div data-testid='balance-block'>Balance</div>,
}))

vi.mock('@/app/components/layout/LoyaltySidebarWidget', () => ({
  LoyaltySidebarWidget: () => <div data-testid='loyalty-sidebar-widget'>Loyalty</div>,
}))

vi.mock('@/app/components/layout/FollowingSwimlane', () => ({
  FollowingSwimlane: () => <div data-testid='following-swimlane'>Following</div>,
}))

describe('SidebarDrawer', () => {
  beforeEach(() => {
    mocks.hasCreators = true
    mocks.isOpen = true
    mocks.setOpen.mockClear()
  })

  function renderDrawer(Component: ComponentType) {
    return render(
      <MemoryRouter>
        <Component />
      </MemoryRouter>,
    )
  }

  it('keeps creator drawer content when creator feature is available', async () => {
    const { SidebarDrawer } = await import('./SidebarDrawer')

    renderDrawer(SidebarDrawer)

    expect(screen.getByTestId('following-swimlane')).toBeInTheDocument()
    expect(screen.getByText('My Creator Profile')).toBeInTheDocument()
  })

  it('removes creator drawer content when creator feature is unavailable', async () => {
    mocks.hasCreators = false
    const { SidebarDrawer } = await import('./SidebarDrawer')

    renderDrawer(SidebarDrawer)

    expect(screen.queryByTestId('following-swimlane')).not.toBeInTheDocument()
    expect(screen.queryByText('My Creator Profile')).not.toBeInTheDocument()
  })

  it('does not expose the menu dialog while closed', async () => {
    mocks.isOpen = false
    const { SidebarDrawer } = await import('./SidebarDrawer')

    renderDrawer(SidebarDrawer)

    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument()
    expect(screen.getByTestId('sidebar-drawer-dialog')).toHaveAttribute('aria-hidden', 'true')
  })
})
