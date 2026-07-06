import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { InboxNotificationItem } from '@/app/components/dialogs/InboxDialog/InboxNotificationItem'
import type { ChainOfferNotification, StyleSeriesNotification } from '@/app/types/inbox'

function makeNotification(kind: StyleSeriesNotification['data']['kind']): StyleSeriesNotification {
  return {
    id: `style-series-jackpota-2026-W23-${kind}`,
    createdAt: '2026-06-01T10:00:00Z',
    status: 'unread',
    type: 'style_series',
    data: {
      brandId: 'jackpota',
      weekKey: '2026-W23',
      kind,
      title: kind === 'invite' ? 'You’re invited: Style Series' : 'Stage results ready',
      description: 'Compete on rotating game styles this week — your best 3 days count. Free to join.',
      image: '/assets/images/style-series/series-trophy.png',
    },
  }
}

function makeChainOfferNotification(): ChainOfferNotification {
  return {
    id: 'notif-chain-test',
    createdAt: '2026-06-01T10:00:00Z',
    status: 'unread',
    type: 'offer_chain_instances',
    data: {
      code: 'preset-chain-offer',
      displayName: 'Starter Chain',
      displayTagline: 'CHAIN OFFERS',
      displayDescription: 'Unlock each offer in sequence.',
      iconInbox: '/assets/images/home-features/Chain Offer.webp',
      status: 'ASSIGNED',
      expiresAt: '2099-06-01T10:00:00Z',
    },
  }
}

describe('InboxNotificationItem (style_series)', () => {
  it('renders the invite with an INVITATION tag, title, and description', () => {
    render(<InboxNotificationItem notification={makeNotification('invite')} />)

    expect(screen.getByText('INVITATION')).toBeInTheDocument()
    expect(screen.getByText('You’re invited: Style Series')).toBeInTheDocument()
    expect(screen.getByText(/best 3 days count/)).toBeInTheDocument()
  })

  it('renders results notifications with the STYLE SERIES tag', () => {
    render(<InboxNotificationItem notification={makeNotification('results')} />)

    expect(screen.getByText('STYLE SERIES')).toBeInTheDocument()
    expect(screen.getByText('Stage results ready')).toBeInTheDocument()
  })

  it('propagates clicks with the full notification payload', () => {
    const onClick = vi.fn()
    const notification = makeNotification('series_final')
    render(<InboxNotificationItem notification={notification} onClick={onClick} />)

    fireEvent.click(screen.getByTestId('inbox-notification-item-click'))

    expect(onClick).toHaveBeenCalledWith(notification)
  })

  it('renders active timers with text-led urgency', () => {
    render(<InboxNotificationItem notification={makeChainOfferNotification()} />)

    expect(screen.getByText('Ends')).toBeInTheDocument()
    expect(screen.getByText(/left/)).toBeInTheDocument()
  })
})
