/**
 * MBSidebarDrawer tests.
 *
 * Verifies visible MegaBonanza drawer social links use brand-owned production URLs.
 */

import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const sidebarMocks = vi.hoisted(() => ({
  isOpen: true,
  setOpen: vi.fn(),
}))

vi.mock('@/app/brands', () => ({
  useBrand: () => ({
    id: 'megabonanza',
    label: 'MegaBonanza',
    logo: '/assets/images/megabonanza/logo.webp',
    themeClass: 'megabonanza',
    features: {},
    preset: {},
    socialLinks: [
      {
        id: 'facebook',
        label: 'Facebook',
        url: 'https://www.facebook.com/MegaBonanza.official',
      },
      {
        id: 'instagram',
        label: 'Instagram',
        url: 'https://www.instagram.com/megabonanza.official',
      },
      {
        id: 'twitter',
        label: 'X (Twitter)',
        url: 'https://x.com/mega_bonanza',
      },
      {
        id: 'tiktok',
        label: 'TikTok',
        url: 'https://tiktok.com/@megabonanza.official',
      },
    ],
  }),
}))

vi.mock('@/app/stores/core/useUIStore', () => ({
  useUIStore: (selector: (state: { openDialog: () => void }) => unknown) => selector({ openDialog: vi.fn() }),
  useSidebarState: () => ({
    isOpen: sidebarMocks.isOpen,
    setOpen: sidebarMocks.setOpen,
  }),
}))

vi.mock('@/app/stores/core/useWalletStore', () => ({
  useWalletBalance: () => ({ gc: 300, sc: 58.56 }),
}))

vi.mock('./MBLoyaltySidebarWidget', () => ({
  MBLoyaltySidebarWidget: () => <div data-testid='mb-loyalty-sidebar-widget'>Loyalty Lounge</div>,
}))

vi.mock('./MBReferFriendSidebarWidget', () => ({
  MBReferFriendSidebarWidget: () => <div data-testid='mb-refer-friend-sidebar-widget'>Refer a Friend</div>,
}))

vi.mock('@/app/components/play-pace', () => ({
  PlayPaceCard: () => <div data-testid='play-pace-card'>Play Pace</div>,
}))

describe('MBSidebarDrawer', () => {
  beforeEach(() => {
    sidebarMocks.isOpen = true
    sidebarMocks.setOpen.mockClear()
  })

  it('uses MegaBonanza brand social URLs instead of inert placeholders', async () => {
    const { MBSidebarDrawer } = await import('./MBSidebarDrawer')

    render(
      <MemoryRouter>
        <MBSidebarDrawer />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Facebook' })).toHaveAttribute(
      'href',
      'https://www.facebook.com/MegaBonanza.official',
    )
    expect(screen.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/megabonanza.official',
    )
    expect(screen.getByRole('link', { name: 'X (Twitter)' })).toHaveAttribute('href', 'https://x.com/mega_bonanza')
    expect(screen.getByRole('link', { name: 'TikTok' })).toHaveAttribute(
      'href',
      'https://tiktok.com/@megabonanza.official',
    )
    expect(screen.getAllByRole('link').some((link) => link.getAttribute('href') === '#')).toBe(false)
    // Profile is the shippable MVP; New Profile links to the light-tower prototype
    expect(screen.getByRole('button', { name: 'Profile' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'New Profile' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Transaction History' })).toBeInTheDocument()
  })

  it('does not expose the menu dialog while closed', async () => {
    sidebarMocks.isOpen = false
    const { MBSidebarDrawer } = await import('./MBSidebarDrawer')

    render(
      <MemoryRouter>
        <MBSidebarDrawer />
      </MemoryRouter>,
    )

    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument()
    expect(screen.getByTestId('mbsidebar-drawer-dialog')).toHaveAttribute('aria-hidden', 'true')
  })
})
