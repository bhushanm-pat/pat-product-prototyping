import { beforeEach, describe, expect, it } from 'vitest'
import { useChainOfferRegistry } from '@/app/chainoffer-simulator/stores/useChainOfferRegistry'
import type { ActiveChainOffer } from '@/app/chainoffer-simulator/types'
import { useQuestlineRegistry } from '@/app/questline-simulator/stores/useQuestlineRegistry'
import { nth } from '@/tests/setup'
import type { ChainOfferNotification, LotteryNotification, InboxNotification } from '@/app/types/inbox'
import { useInboxStore } from '../features/useInboxStore'

function makeChainOfferNotification(params: {
  id: string
  status: 'read' | 'unread'
  createdAt: string
}): ChainOfferNotification {
  return {
    id: params.id,
    type: 'offer_chain_instances',
    status: params.status,
    createdAt: params.createdAt,
    data: {
      code: 'offer-1',
      displayName: 'Chain Offer',
      displayTagline: 'CHAIN OFFERS',
      displayDescription: 'Unlock rewards',
      iconInbox: '/offer.png',
      status: 'ASSIGNED',
      expiresAt: '2026-12-31T00:00:00.000Z',
    },
  }
}

function makeLotteryNotification(params: { id: string; createdAt: string }): LotteryNotification {
  return {
    id: params.id,
    type: 'lottery',
    status: 'unread',
    createdAt: params.createdAt,
    data: {
      periodId: 'period-1',
      resultType: 'lost',
      currency: 'SC',
      ticketsUsed: 10,
      drawTime: params.createdAt,
      image: '/lottery.png',
    },
  }
}

function seedChainOfferRegistryNotification(params: { offerId: string; createdAt: string }): string {
  const offer: ActiveChainOffer = {
    config: {
      offerType: 'CHAIN_OFFER',
      durationMinutes: 60,
      items: [],
      displayName: 'Chain Offer',
      displayTagline: 'CHAIN OFFERS',
      displayDescription: 'Unlock rewards',
    },
    startedAt: new Date(params.createdAt).getTime(),
    expiresAt: Date.now() + 60 * 60 * 1000,
    items: [],
    completed: false,
  }

  useChainOfferRegistry.setState((state) => {
    const items = new Map(state.items)
    items.set(params.offerId, offer)
    return { items }
  })

  return `notif-chain-${params.offerId}`
}

describe('useInboxStore', () => {
  beforeEach(() => {
    useChainOfferRegistry.getState().clear()
    useQuestlineRegistry.getState().clear()
    useInboxStore.getState().reset()
  })

  describe('addNotification', () => {
    it('prepends new notification to the list', () => {
      const notification = makeChainOfferNotification({
        id: 'notif-1',
        status: 'unread',
        createdAt: '2026-01-01T00:00:00.000Z',
      })

      useInboxStore.getState().addNotification(notification)

      const { notifications } = useInboxStore.getState()
      expect(notifications).toHaveLength(1)
      expect(nth(notifications, 0).id).toBe('notif-1')
    })

    it('adds to the front (newest first)', () => {
      const n1 = makeChainOfferNotification({ id: 'older', status: 'unread', createdAt: '2026-01-01T00:00:00Z' })
      const n2 = makeChainOfferNotification({ id: 'newer', status: 'unread', createdAt: '2026-01-02T00:00:00Z' })

      useInboxStore.getState().addNotification(n1)
      useInboxStore.getState().addNotification(n2)

      expect(nth(useInboxStore.getState().notifications, 0).id).toBe('newer')
    })
  })

  describe('removeNotification', () => {
    it('removes notification by ID', () => {
      const n1 = makeChainOfferNotification({ id: 'keep', status: 'unread', createdAt: '2026-01-01T00:00:00Z' })
      const n2 = makeChainOfferNotification({ id: 'remove', status: 'unread', createdAt: '2026-01-02T00:00:00Z' })
      useInboxStore.setState({ notifications: [n1, n2] })

      useInboxStore.getState().removeNotification('remove')

      const ids = useInboxStore.getState().notifications.map((n) => n.id)
      expect(ids).toEqual(['keep'])
    })

    it('does nothing when removing non-existent ID', () => {
      const n = makeChainOfferNotification({ id: 'exist', status: 'unread', createdAt: '2026-01-01T00:00:00Z' })
      useInboxStore.setState({ notifications: [n] })

      useInboxStore.getState().removeNotification('non-existent')

      expect(useInboxStore.getState().notifications).toHaveLength(1)
    })
  })

  describe('updateNotificationStatus', () => {
    it('marks a specific notification as read', () => {
      const n = makeChainOfferNotification({ id: 'notif-1', status: 'unread', createdAt: '2026-01-01T00:00:00Z' })
      useInboxStore.setState({ notifications: [n] })

      useInboxStore.getState().updateNotificationStatus('notif-1', 'read')

      expect(nth(useInboxStore.getState().notifications, 0).status).toBe('read')
    })

    it('does not affect other notifications', () => {
      const n1 = makeChainOfferNotification({ id: 'n1', status: 'unread', createdAt: '2026-01-01T00:00:00Z' })
      const n2 = makeChainOfferNotification({ id: 'n2', status: 'unread', createdAt: '2026-01-02T00:00:00Z' })
      useInboxStore.setState({ notifications: [n1, n2] })

      useInboxStore.getState().updateNotificationStatus('n1', 'read')

      expect(useInboxStore.getState().notifications.find((n) => n.id === 'n2')?.status).toBe('unread')
    })
  })

  describe('markAllAsRead', () => {
    it('sets all notifications to read', () => {
      const notifications: InboxNotification[] = [
        makeChainOfferNotification({ id: 'n1', status: 'unread', createdAt: '2026-01-01T00:00:00Z' }),
        makeChainOfferNotification({ id: 'n2', status: 'unread', createdAt: '2026-01-02T00:00:00Z' }),
        makeLotteryNotification({ id: 'l1', createdAt: '2026-01-03T00:00:00Z' }),
      ]
      useInboxStore.setState({ notifications })

      useInboxStore.getState().markAllAsRead()

      const all = useInboxStore.getState().notifications
      expect(all.every((n) => n.status === 'read')).toBe(true)
    })

    it('is idempotent on already-read notifications', () => {
      const n = makeChainOfferNotification({ id: 'n1', status: 'read', createdAt: '2026-01-01T00:00:00Z' })
      useInboxStore.setState({ notifications: [n] })

      useInboxStore.getState().markAllAsRead()

      expect(nth(useInboxStore.getState().notifications, 0).status).toBe('read')
    })
  })

  describe('dialog state', () => {
    it('opens inbox', () => {
      useInboxStore.getState().openInbox()
      expect(useInboxStore.getState().isOpen).toBe(true)
    })

    it('closes inbox', () => {
      useInboxStore.setState({ isOpen: true })
      useInboxStore.getState().closeInbox()
      expect(useInboxStore.getState().isOpen).toBe(false)
    })

    it('toggles inbox', () => {
      expect(useInboxStore.getState().isOpen).toBe(false)
      useInboxStore.getState().toggleInbox()
      expect(useInboxStore.getState().isOpen).toBe(true)
      useInboxStore.getState().toggleInbox()
      expect(useInboxStore.getState().isOpen).toBe(false)
    })
  })

  describe('syncFromRegistries', () => {
    it('preserves read state for existing registry notifications', () => {
      const registryNotification = makeChainOfferNotification({
        id: 'notif-chain-1',
        status: 'unread',
        createdAt: '2026-02-21T00:00:00.000Z',
      })

      seedChainOfferRegistryNotification({
        offerId: '1',
        createdAt: registryNotification.createdAt,
      })

      useInboxStore.getState().syncFromRegistries()
      useInboxStore.getState().updateNotificationStatus('notif-chain-1', 'read')

      useInboxStore.getState().syncFromRegistries()

      const synced = useInboxStore.getState().notifications.find((n) => n.id === 'notif-chain-1')
      expect(synced?.status).toBe('read')
    })

    it('keeps lottery notifications while syncing registry notifications', () => {
      const registryNotification = makeChainOfferNotification({
        id: 'notif-chain-1',
        status: 'unread',
        createdAt: '2026-02-21T00:00:00.000Z',
      })

      seedChainOfferRegistryNotification({
        offerId: '1',
        createdAt: registryNotification.createdAt,
      })

      const lotteryNotification = makeLotteryNotification({
        id: 'lottery-1',
        createdAt: '2026-02-21T01:00:00.000Z',
      })

      useInboxStore.setState({
        notifications: [lotteryNotification],
        isLoading: false,
        isOpen: true,
      })

      useInboxStore.getState().syncFromRegistries()

      const next = useInboxStore.getState().notifications
      expect(next.some((n) => n.id === 'notif-chain-1')).toBe(true)
      expect(next.some((n) => n.id === 'lottery-1')).toBe(true)
    })

    it('sorts merged notifications by createdAt descending', () => {
      seedChainOfferRegistryNotification({
        offerId: 'older',
        createdAt: '2026-01-01T00:00:00.000Z',
      })
      seedChainOfferRegistryNotification({
        offerId: 'newer',
        createdAt: '2026-03-01T00:00:00.000Z',
      })

      const lottery = makeLotteryNotification({ id: 'mid', createdAt: '2026-02-01T00:00:00.000Z' })
      useInboxStore.setState({ notifications: [lottery] })

      useInboxStore.getState().syncFromRegistries()

      const ids = useInboxStore.getState().notifications.map((n) => n.id)
      expect(ids).toEqual(['notif-chain-newer', 'mid', 'notif-chain-older'])
    })

    it('removes registry notifications that are no longer returned', () => {
      seedChainOfferRegistryNotification({
        offerId: 'exists',
        createdAt: '2026-01-01T00:00:00Z',
      })
      useInboxStore.getState().syncFromRegistries()

      useChainOfferRegistry.getState().clear()
      useInboxStore.getState().syncFromRegistries()

      const chain = useInboxStore.getState().notifications.filter((n) => n.type === 'offer_chain_instances')
      expect(chain).toHaveLength(0)
    })
  })
})
