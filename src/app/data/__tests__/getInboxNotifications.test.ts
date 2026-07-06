import { describe, expect, it } from 'vitest'

import type { ActiveChainOffer } from '@/app/chainoffer-simulator/types'
import type { ActiveQuest, ActiveQuestline } from '@/app/questline-simulator/types'
import {
  canOpenChainOffer,
  canOpenQuestline,
  getInboxNotificationsFromRegistrySnapshot,
  orderInboxNotificationsByCreatedAtDesc,
} from '@/app/data/getInboxNotifications'

const NOW = Date.UTC(2026, 5, 7, 12)

function createChainOffer(overrides: Partial<ActiveChainOffer> = {}): ActiveChainOffer {
  return {
    config: {
      offerType: 'CHAIN_OFFER',
      durationMinutes: 60,
      items: [],
      displayName: 'Chain Offer',
    },
    startedAt: NOW - 10_000,
    expiresAt: NOW + 10_000,
    items: [],
    completed: false,
    ...overrides,
  }
}

function createQuest(status: ActiveQuest['status']): ActiveQuest {
  return {
    progressCurrent: status === 'completed' || status === 'unclaimed' ? 10 : 0,
    progressTarget: 10,
    progressEvent: 'PLAY',
    status,
    title: 'Quest',
    description: 'Spin to progress.',
    rewards: [],
  }
}

function createQuestline(overrides: Partial<ActiveQuestline> = {}): ActiveQuestline {
  return {
    config: {
      visualStyle: 'normal',
      quests: [],
      bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
      durationMinutes: 60,
      claimWindowMinutes: 5,
      displayName: 'Questline',
    },
    startedAt: NOW - 20_000,
    expiresAt: NOW + 10_000,
    allQuestsCompletedAt: 0,
    quests: [createQuest('in_progress')],
    bonusReward: {
      claimed: false,
      rewards: [],
    },
    ...overrides,
  }
}

describe('getInboxNotificationsFromRegistrySnapshot', () => {
  it('orders notifications by createdAt without mutating input', () => {
    const older = {
      id: 'older',
      type: 'offer_chain_instances',
      status: 'unread',
      createdAt: '2026-06-07T10:00:00.000Z',
      data: {
        code: 'older',
        displayName: 'Older',
        iconInbox: '',
        status: 'ASSIGNED',
        expiresAt: '2026-06-08T10:00:00.000Z',
      },
    } as const
    const newer = {
      ...older,
      id: 'newer',
      createdAt: '2026-06-07T11:00:00.000Z',
      data: {
        ...older.data,
        code: 'newer',
      },
    } as const
    const input = [older, newer]

    expect(orderInboxNotificationsByCreatedAtDesc(input).map((notification) => notification.id)).toEqual([
      'newer',
      'older',
    ])
    expect(input.map((notification) => notification.id)).toEqual(['older', 'newer'])
  })

  it('derives sorted chain offer notifications from one injected clock', () => {
    const notifications = getInboxNotificationsFromRegistrySnapshot(
      {
        chainOffers: new Map([
          ['expired-offer', createChainOffer({ startedAt: NOW - 30_000, expiresAt: NOW - 1 })],
          ['active-offer', createChainOffer({ startedAt: NOW - 1_000, expiresAt: NOW + 1 })],
        ]),
        questlines: new Map(),
      },
      NOW,
    )

    expect(notifications.map((notification) => notification.id)).toEqual([
      'notif-chain-active-offer',
      'notif-chain-expired-offer',
    ])

    const active = notifications[0]
    const expired = notifications[1]
    if (active?.type !== 'offer_chain_instances' || expired?.type !== 'offer_chain_instances') {
      throw new Error('Expected chain offer notifications')
    }

    expect(active.status).toBe('unread')
    expect(active.data.status).toBe('ASSIGNED')
    expect(expired.status).toBe('read')
    expect(expired.data.status).toBe('EXPIRED')
  })

  it('uses injected time for chain offer openability', () => {
    const offer = createChainOffer({ expiresAt: NOW })

    expect(canOpenChainOffer(offer, NOW)).toBe(true)
    expect(canOpenChainOffer(offer, NOW + 1)).toBe(false)
  })

  it('does not mark empty claim-phase questlines as claimable or completed', () => {
    const questline = createQuestline({
      expiresAt: NOW - 1,
      quests: [],
      bonusReward: {
        claimed: false,
        rewards: [],
      },
    })

    const notifications = getInboxNotificationsFromRegistrySnapshot(
      {
        chainOffers: new Map(),
        questlines: new Map([['empty-questline', questline]]),
      },
      NOW,
    )

    const notification = notifications[0]
    if (notification?.type !== 'questlines') {
      throw new Error('Expected questline notification')
    }

    expect(notification.data.status).toBe('IN_PROGRESS')
    expect(canOpenQuestline(questline, NOW)).toBe(false)
  })

  it('keeps unclaimed questline rewards open during claim phase', () => {
    const questline = createQuestline({
      expiresAt: NOW - 1,
      quests: [createQuest('completed'), createQuest('unclaimed')],
    })

    const notifications = getInboxNotificationsFromRegistrySnapshot(
      {
        chainOffers: new Map(),
        questlines: new Map([['claimable-questline', questline]]),
      },
      NOW,
    )

    const notification = notifications[0]
    if (notification?.type !== 'questlines') {
      throw new Error('Expected questline notification')
    }

    expect(notification.data.status).toBe('UNCLAIMED')
    expect(notification.status).toBe('unread')
    expect(canOpenQuestline(questline, NOW)).toBe(true)
  })
})
