/**
 * Chain Offer Completion Flow — Integration Test
 *
 * Tests the full lifecycle: create → claim items sequentially → complete.
 * Uses real stores, no mocks.
 */

import { beforeEach, describe, expect, it, vi, afterEach } from 'vitest'
import { useChainOfferRegistry } from '@/app/chainoffer-simulator/stores/useChainOfferRegistry'
import { DEFAULT_CHAIN_OFFER_CONFIG, DEFAULT_MULTIOPTIONAL_CONFIG } from '@/app/chainoffer-simulator/constants'
import type { ChainOfferConfig } from '@/app/chainoffer-simulator/types'

function resetStore() {
  useChainOfferRegistry.getState().clear()
  useChainOfferRegistry.getState().resetInitFlags()
}

describe('chain offer completion flow', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-15T12:00:00.000Z'))
    resetStore()
  })

  afterEach(() => {
    resetStore()
    vi.useRealTimers()
  })

  it('completes a sequential chain offer by claiming all items in order', () => {
    const result = useChainOfferRegistry.getState().create('test-offer', DEFAULT_CHAIN_OFFER_CONFIG)
    expect(result.success).toBe(true)

    const offer = useChainOfferRegistry.getState().items.get('test-offer')!
    expect(offer.items).toHaveLength(3)
    expect(offer.completed).toBe(false)

    // First item should be UNLOCKED, rest LOCKED
    expect(offer.items[0]!.status).toBe('UNLOCKED')
    expect(offer.items[1]!.status).toBe('LOCKED')
    expect(offer.items[2]!.status).toBe('LOCKED')

    // Claim first item
    const claim1 = useChainOfferRegistry.getState().claimItem('test-offer', 'item-1')
    expect(claim1.success).toBe(true)

    const afterClaim1 = useChainOfferRegistry.getState().items.get('test-offer')!
    expect(afterClaim1.items[0]!.status).toBe('CLAIMED')
    expect(afterClaim1.items[1]!.status).toBe('UNLOCKED') // auto-unlocked
    expect(afterClaim1.items[2]!.status).toBe('LOCKED')
    expect(afterClaim1.completed).toBe(false)

    // Claim second item
    useChainOfferRegistry.getState().claimItem('test-offer', 'item-2')

    const afterClaim2 = useChainOfferRegistry.getState().items.get('test-offer')!
    expect(afterClaim2.items[1]!.status).toBe('CLAIMED')
    expect(afterClaim2.items[2]!.status).toBe('UNLOCKED')
    expect(afterClaim2.completed).toBe(false)

    // Claim third (last) item
    useChainOfferRegistry.getState().claimItem('test-offer', 'item-3')

    const afterClaim3 = useChainOfferRegistry.getState().items.get('test-offer')!
    expect(afterClaim3.items[2]!.status).toBe('CLAIMED')
    expect(afterClaim3.completed).toBe(true)
  })

  it('prevents claiming items out of order in sequential offers', () => {
    const store = useChainOfferRegistry.getState()
    store.create('test-offer', DEFAULT_CHAIN_OFFER_CONFIG)

    // Try to claim the second item before the first
    const result = store.claimItem('test-offer', 'item-2')
    expect(result.success).toBe(false)
    expect(result.reason).toBe('not_unlocked')
  })

  it('prevents double-claiming the same item', () => {
    const store = useChainOfferRegistry.getState()
    store.create('test-offer', DEFAULT_CHAIN_OFFER_CONFIG)

    store.claimItem('test-offer', 'item-1')
    const result = store.claimItem('test-offer', 'item-1')
    expect(result.success).toBe(false)
    expect(result.reason).toBe('already_claimed')
  })

  it('prevents claiming after offer expires', () => {
    const store = useChainOfferRegistry.getState()
    store.create('test-offer', DEFAULT_CHAIN_OFFER_CONFIG)

    // Advance past expiry (15 min default)
    vi.advanceTimersByTime(16 * 60 * 1000)

    const result = store.claimItem('test-offer', 'item-1')
    expect(result.success).toBe(false)
    expect(result.reason).toBe('expired')
  })

  it('returns invalid_item for non-existent offer', () => {
    const result = useChainOfferRegistry.getState().claimItem('non-existent', 'item-1')
    expect(result.success).toBe(false)
    expect(result.reason).toBe('invalid_item')
  })

  it('returns invalid_item for non-existent item in valid offer', () => {
    const store = useChainOfferRegistry.getState()
    store.create('test-offer', DEFAULT_CHAIN_OFFER_CONFIG)

    const result = store.claimItem('test-offer', 'item-999')
    expect(result.success).toBe(false)
    expect(result.reason).toBe('invalid_item')
  })

  it('completes a multioptional offer on single purchase', () => {
    useChainOfferRegistry.getState().create('multi-offer', DEFAULT_MULTIOPTIONAL_CONFIG)

    const offer = useChainOfferRegistry.getState().items.get('multi-offer')!
    // All items should be UNLOCKED in multioptional
    for (const item of offer.items) {
      expect(item.status).toBe('UNLOCKED')
    }

    // Claim any single item — should complete the offer
    useChainOfferRegistry.getState().claimItem('multi-offer', 'item-2')

    const after = useChainOfferRegistry.getState().items.get('multi-offer')!
    expect(after.completed).toBe(true)
  })

  it('prevents claiming after multioptional is completed', () => {
    const store = useChainOfferRegistry.getState()
    store.create('multi-offer', DEFAULT_MULTIOPTIONAL_CONFIG)

    store.claimItem('multi-offer', 'item-1')

    const result = useChainOfferRegistry.getState().claimItem('multi-offer', 'item-2')
    expect(result.success).toBe(false)
    expect(result.reason).toBe('already_completed')
  })

  it('generates rewards for each item during creation', () => {
    const config: ChainOfferConfig = {
      offerType: 'CHAIN_OFFER',
      durationMinutes: 30,
      items: [{ type: 'FREE', rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false } }],
    }

    useChainOfferRegistry.getState().create('reward-test', config)
    const offer = useChainOfferRegistry.getState().items.get('reward-test')!

    expect(offer.items[0]!.rewards.length).toBe(2)
    const rewardTypes = offer.items[0]!.rewards.map((r) => r.type)
    expect(rewardTypes).toContain('GC')
    expect(rewardTypes).toContain('SC')
  })

  it('rejects duplicate offer creation', () => {
    const store = useChainOfferRegistry.getState()
    store.create('dup-offer', DEFAULT_CHAIN_OFFER_CONFIG)

    const result = store.create('dup-offer', DEFAULT_CHAIN_OFFER_CONFIG)
    expect(result.success).toBe(false)
  })

  it('remove clears a single offer', () => {
    const store = useChainOfferRegistry.getState()
    store.create('offer-a', DEFAULT_CHAIN_OFFER_CONFIG)
    store.create('offer-b', DEFAULT_CHAIN_OFFER_CONFIG)

    store.remove('offer-a')

    expect(useChainOfferRegistry.getState().items.has('offer-a')).toBe(false)
    expect(useChainOfferRegistry.getState().items.has('offer-b')).toBe(true)
  })

  it('clear removes all offers', () => {
    const store = useChainOfferRegistry.getState()
    store.create('offer-a', DEFAULT_CHAIN_OFFER_CONFIG)
    store.create('offer-b', DEFAULT_CHAIN_OFFER_CONFIG)

    store.clear()

    expect(useChainOfferRegistry.getState().items.size).toBe(0)
  })
})
