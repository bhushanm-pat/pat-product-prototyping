import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import type { ActiveChainOffer, ActiveMapItem } from '../types'
import { DEFAULT_CHAIN_OFFER_CONFIG } from '../constants'
import { useChainOfferIconInfo } from './useChainOfferSelectors'

const chainOffers = new Map<string, ActiveChainOffer>()

vi.mock('./useChainOfferRegistry', () => ({
  useChainOfferRegistry: (
    selector: (state: {
      items: Map<string, ActiveChainOffer>
      hasInitialized: boolean
      userClearedAll: boolean
    }) => unknown,
  ) =>
    selector({
      items: chainOffers,
      hasInitialized: true,
      userClearedAll: false,
    }),
}))

function createItem(id: string, status: ActiveMapItem['status']): ActiveMapItem {
  return {
    id,
    name: `Item ${id}`,
    position: 1,
    type: 'FREE',
    status,
    rewards: [{ type: 'GC', amount: 1000 }],
    backgroundImage: '',
  }
}

function createOffer(overrides: Partial<ActiveChainOffer> = {}): ActiveChainOffer {
  return {
    config: DEFAULT_CHAIN_OFFER_CONFIG,
    startedAt: Date.now() - 10_000,
    expiresAt: Date.now() + 10_000,
    items: [createItem('1', 'UNLOCKED'), createItem('2', 'LOCKED'), createItem('3', 'LOCKED')],
    completed: false,
    ...overrides,
  }
}

describe('useChainOfferIconInfo', () => {
  beforeEach(() => {
    chainOffers.clear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns zero progress for offers with no items', () => {
    chainOffers.set('empty-offer', createOffer({ items: [], config: { ...DEFAULT_CHAIN_OFFER_CONFIG, items: [] } }))

    const { result } = renderHook(() => useChainOfferIconInfo('empty-offer'))
    expect(result.current.progress).toBe(0)
  })

  it('returns inactive for nonexistent offer', () => {
    const { result } = renderHook(() => useChainOfferIconInfo('nonexistent'))
    expect(result.current.isActive).toBe(false)
    expect(result.current.progress).toBe(0)
    expect(result.current.isExpired).toBe(false)
    expect(result.current.isCompleted).toBe(false)
  })

  it('returns inactive for null offerId', () => {
    const { result } = renderHook(() => useChainOfferIconInfo(null))
    expect(result.current.isActive).toBe(false)
  })

  it('returns active with correct progress for partially claimed offer', () => {
    chainOffers.set(
      'partial',
      createOffer({
        items: [createItem('1', 'CLAIMED'), createItem('2', 'UNLOCKED'), createItem('3', 'LOCKED')],
      }),
    )

    const { result } = renderHook(() => useChainOfferIconInfo('partial'))
    expect(result.current.isActive).toBe(true)
    expect(result.current.progress).toBe(33) // 1 of 3 claimed = 33%
  })

  it('returns 100% progress for fully claimed offer', () => {
    chainOffers.set(
      'complete',
      createOffer({
        items: [createItem('1', 'CLAIMED'), createItem('2', 'CLAIMED'), createItem('3', 'CLAIMED')],
        completed: true,
      }),
    )

    const { result } = renderHook(() => useChainOfferIconInfo('complete'))
    expect(result.current.progress).toBe(100)
    expect(result.current.isCompleted).toBe(true)
  })

  it('detects expired offer', () => {
    chainOffers.set('expired', createOffer({ expiresAt: Date.now() - 1000 }))

    const { result } = renderHook(() => useChainOfferIconInfo('expired'))
    expect(result.current.isExpired).toBe(true)
  })

  it('updates expiry state when time passes without registry mutation', () => {
    const now = Date.UTC(2026, 5, 7, 15)
    vi.useFakeTimers()
    vi.setSystemTime(now)
    chainOffers.set('soon-expired', createOffer({ expiresAt: now + 1000 }))

    const { result, unmount } = renderHook(() => useChainOfferIconInfo('soon-expired'))
    expect(result.current.isExpired).toBe(false)

    act(() => {
      vi.setSystemTime(now + 2500)
      vi.advanceTimersByTime(2000)
    })

    expect(result.current.isExpired).toBe(true)
    unmount()
  })

  it('detects unclaimed rewards when UNLOCKED item exists', () => {
    chainOffers.set(
      'unclaimed',
      createOffer({
        items: [createItem('1', 'CLAIMED'), createItem('2', 'UNLOCKED')],
      }),
    )

    const { result } = renderHook(() => useChainOfferIconInfo('unclaimed'))
    expect(result.current.hasUnclaimedRewards).toBe(true)
  })

  it('reports no unclaimed rewards when all items are LOCKED or CLAIMED', () => {
    chainOffers.set(
      'all-locked',
      createOffer({
        items: [createItem('1', 'CLAIMED'), createItem('2', 'LOCKED')],
      }),
    )

    const { result } = renderHook(() => useChainOfferIconInfo('all-locked'))
    expect(result.current.hasUnclaimedRewards).toBe(false)
  })
})
