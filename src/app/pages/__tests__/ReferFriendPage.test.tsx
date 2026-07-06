/**
 * ReferFriendPage tests.
 *
 * Verifies route-level refer-a-friend rendering keeps brand-specific RAF content.
 */

import { fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  brandId: 'megabonanza',
  writeClipboardText: vi.fn(),
}))

vi.mock('@/app/brands', () => ({
  useBrandId: () => mocks.brandId,
  useBrandSlot: () => {
    return function MockPageShell({ children, title }: { children: ReactNode; title?: string }) {
      return (
        <section data-testid='brand-page-shell'>
          <h1>{title}</h1>
          {children}
        </section>
      )
    }
  },
}))

vi.mock('@/app/components/lobby/ReferFriendBlock', () => ({
  ReferFriendBlock: () => <div data-testid='playfame-refer-friend-block'>PlayFame RAF</div>,
}))

describe('ReferFriendPage', () => {
  beforeEach(() => {
    mocks.brandId = 'megabonanza'
    mocks.writeClipboardText.mockReset()
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: mocks.writeClipboardText,
      },
    })
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: undefined,
    })
  })

  it('renders production-shaped MegaBonanza RAF page content', async () => {
    const { ReferFriendPage } = await import('../ReferFriendPage')

    render(<ReferFriendPage />)

    expect(screen.getAllByRole('heading', { name: 'Refer a Friend' })).toHaveLength(2)
    expect(screen.getByTestId('mb-refer-friend-page')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Refer Friend' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Get up to 65 Sweepstakes Coins!' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'How does it work?' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'My Referrals' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Promotion Terms Apply' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Share Link' })).not.toBeInTheDocument()
    expect(screen.queryByTestId('playfame-refer-friend-block')).not.toBeInTheDocument()
  })

  it('copies MegaBonanza referral message', async () => {
    const { ReferFriendPage } = await import('../ReferFriendPage')

    render(<ReferFriendPage />)
    fireEvent.click(screen.getByRole('button', { name: 'Copy Link' }))

    expect(mocks.writeClipboardText).toHaveBeenCalledWith(
      'Join Mega Bonanza using my code 317ABC!\nhttps://www.megabonanza.com/?r=317...',
    )
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument()
  })

  it('preserves PlayFame prototype RAF content for other brands', async () => {
    mocks.brandId = 'playfame'
    const { ReferFriendPage } = await import('../ReferFriendPage')

    render(<ReferFriendPage />)

    expect(screen.getByTestId('playfame-refer-friend-block')).toHaveTextContent('PlayFame RAF')
    expect(screen.queryByTestId('mb-refer-friend-block')).not.toBeInTheDocument()
  })
})
