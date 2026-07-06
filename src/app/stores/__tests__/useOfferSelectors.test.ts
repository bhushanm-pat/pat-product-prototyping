import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import type { ActiveChainOffer } from '@/app/chainoffer-simulator/types'
import { DEFAULT_CHAIN_OFFER_CONFIG } from '@/app/chainoffer-simulator/constants'
import type { ActiveQuestline } from '@/app/questline-simulator/types'
import type { ActiveRandomReward } from '@/app/randomreward-simulator/types'
import { useAllOffers, useOffersInitStatus } from '../offers/useOfferSelectors'

const chainOffers = new Map<string, ActiveChainOffer>()
const questlines = new Map<string, ActiveQuestline>()
const randomRewards = new Map<string, ActiveRandomReward>()
const chainOfferInit = { hasInitialized: false, userClearedAll: false }
const questlineInit = { hasInitialized: false, userClearedAll: false }
const randomRewardInit = { hasInitialized: false, userClearedAll: false }

vi.mock('@/app/chainoffer-simulator/stores/useChainOfferRegistry', () => ({
  useChainOfferRegistry: (
    selector: (state: {
      hasInitialized: boolean
      items: Map<string, ActiveChainOffer>
      userClearedAll: boolean
    }) => unknown,
  ) => selector({ items: chainOffers, ...chainOfferInit }),
}))

vi.mock('@/app/questline-simulator/stores/useQuestlineRegistry', () => ({
  useQuestlineRegistry: (
    selector: (state: {
      hasInitialized: boolean
      items: Map<string, ActiveQuestline>
      userClearedAll: boolean
    }) => unknown,
  ) => selector({ items: questlines, ...questlineInit }),
}))

vi.mock('@/app/randomreward-simulator/stores/useRandomRewardRegistry', () => ({
  useRandomRewardRegistry: (
    selector: (state: {
      hasInitialized: boolean
      items: Map<string, ActiveRandomReward>
      userClearedAll: boolean
    }) => unknown,
  ) => selector({ items: randomRewards, ...randomRewardInit }),
}))

describe('useAllOffers', () => {
  beforeEach(() => {
    chainOffers.clear()
    questlines.clear()
    randomRewards.clear()
    chainOfferInit.hasInitialized = false
    chainOfferInit.userClearedAll = false
    questlineInit.hasInitialized = false
    questlineInit.userClearedAll = false
    randomRewardInit.hasInitialized = false
    randomRewardInit.userClearedAll = false
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns empty array when no offers exist', () => {
    const { result } = renderHook(() => useAllOffers())
    expect(result.current).toHaveLength(0)
  })

  it('includes both chain offers and questlines in results', () => {
    chainOffers.set('co-1', {
      config: DEFAULT_CHAIN_OFFER_CONFIG,
      startedAt: Date.now() - 10_000,
      expiresAt: Date.now() + 10_000,
      items: [{ id: 'i1', name: 'a', position: 1, type: 'FREE', status: 'UNLOCKED', rewards: [], backgroundImage: '' }],
      completed: false,
    })

    questlines.set('ql-1', {
      config: {
        visualStyle: 'normal',
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
        bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
        durationMinutes: 5,
        claimWindowMinutes: 1,
      },
      startedAt: Date.now() - 10_000,
      expiresAt: Date.now() + 10_000,
      allQuestsCompletedAt: 0,
      quests: [
        {
          status: 'in_progress',
          progressCurrent: 0,
          progressTarget: 5,
          progressEvent: 'PLAY',
          title: 'Test',
          description: '',
          rewards: [],
        },
      ],
      bonusReward: { claimed: false, rewards: [] },
    })

    const { result } = renderHook(() => useAllOffers())
    const ids = result.current.map((e) => e.id)
    expect(ids).toContain('co-1')
    expect(ids).toContain('ql-1')
  })

  it('calculates chain offer progress from claimed items', () => {
    chainOffers.set('co-progress', {
      config: DEFAULT_CHAIN_OFFER_CONFIG,
      startedAt: Date.now() - 10_000,
      expiresAt: Date.now() + 10_000,
      items: [
        { id: '1', name: 'a', position: 1, type: 'FREE', status: 'CLAIMED', rewards: [], backgroundImage: '' },
        { id: '2', name: 'b', position: 2, type: 'FREE', status: 'UNLOCKED', rewards: [], backgroundImage: '' },
      ],
      completed: false,
    })

    const { result } = renderHook(() => useAllOffers())
    const entry = result.current.find((e) => e.id === 'co-progress')!
    expect(entry.progress).toBe(50)
  })

  it('marks expired chain offers', () => {
    chainOffers.set('co-expired', {
      config: DEFAULT_CHAIN_OFFER_CONFIG,
      startedAt: Date.now() - 60_000,
      expiresAt: Date.now() - 1_000,
      items: [{ id: '1', name: 'a', position: 1, type: 'FREE', status: 'UNLOCKED', rewards: [], backgroundImage: '' }],
      completed: false,
    })

    const { result } = renderHook(() => useAllOffers())
    const entry = result.current.find((e) => e.id === 'co-expired')!
    expect(entry.isExpired).toBe(true)
  })

  it('detects unclaimed rewards in chain offers', () => {
    chainOffers.set('co-unclaimed', {
      config: DEFAULT_CHAIN_OFFER_CONFIG,
      startedAt: Date.now() - 10_000,
      expiresAt: Date.now() + 10_000,
      items: [
        { id: '1', name: 'a', position: 1, type: 'FREE', status: 'CLAIMED', rewards: [], backgroundImage: '' },
        { id: '2', name: 'b', position: 2, type: 'FREE', status: 'UNLOCKED', rewards: [], backgroundImage: '' },
      ],
      completed: false,
    })

    const { result } = renderHook(() => useAllOffers())
    const entry = result.current.find((e) => e.id === 'co-unclaimed')!
    expect(entry.hasUnclaimedRewards).toBe(true)
  })

  it('updates chain offer expiry state when time passes without registry mutation', () => {
    const now = Date.UTC(2026, 5, 7, 15)
    vi.useFakeTimers()
    vi.setSystemTime(now)

    chainOffers.set('co-soon-expired', {
      config: DEFAULT_CHAIN_OFFER_CONFIG,
      startedAt: now - 10_000,
      expiresAt: now + 1000,
      items: [{ id: '1', name: 'a', position: 1, type: 'FREE', status: 'UNLOCKED', rewards: [], backgroundImage: '' }],
      completed: false,
    })

    const { result, unmount } = renderHook(() => useAllOffers())
    const beforeExpiry = result.current.find((e) => e.id === 'co-soon-expired')!
    expect(beforeExpiry.isExpired).toBe(false)
    expect(beforeExpiry.hasUnclaimedRewards).toBe(true)

    act(() => {
      vi.setSystemTime(now + 2500)
      vi.advanceTimersByTime(2000)
    })

    const afterExpiry = result.current.find((e) => e.id === 'co-soon-expired')!
    expect(afterExpiry.isExpired).toBe(true)
    expect(afterExpiry.hasUnclaimedRewards).toBe(false)
    unmount()
  })

  it('updates questline expiry state when time passes without registry mutation', () => {
    const now = Date.UTC(2026, 5, 7, 15)
    vi.useFakeTimers()
    vi.setSystemTime(now)

    questlines.set('ql-soon-expired', {
      config: {
        visualStyle: 'normal',
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
        bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
        durationMinutes: 5,
        claimWindowMinutes: 0,
      },
      startedAt: now - 10_000,
      expiresAt: now + 1000,
      allQuestsCompletedAt: 0,
      quests: [
        {
          status: 'in_progress',
          progressCurrent: 0,
          progressTarget: 5,
          progressEvent: 'PLAY',
          title: 'Test',
          description: '',
          rewards: [],
        },
      ],
      bonusReward: { claimed: false, rewards: [] },
    })

    const { result, unmount } = renderHook(() => useAllOffers())
    const beforeExpiry = result.current.find((e) => e.id === 'ql-soon-expired')!
    expect(beforeExpiry.isExpired).toBe(false)

    act(() => {
      vi.setSystemTime(now + 2500)
      vi.advanceTimersByTime(2000)
    })

    const afterExpiry = result.current.find((e) => e.id === 'ql-soon-expired')!
    expect(afterExpiry.isExpired).toBe(true)
    unmount()
  })

  it('returns zero progress for chain offers with no map items', () => {
    chainOffers.set('empty-offer', {
      config: {
        ...DEFAULT_CHAIN_OFFER_CONFIG,
        items: [],
      },
      startedAt: Date.now() - 10_000,
      expiresAt: Date.now() + 10_000,
      items: [],
      completed: false,
    })

    const { result } = renderHook(() => useAllOffers())
    const entry = result.current.find((item) => item.id === 'empty-offer')!
    expect(entry.progress).toBe(0)
  })

  it('does not mark empty hydrated questlines as claimable or completed', () => {
    chainOffers.clear()
    questlines.clear()

    const now = Date.now()
    questlines.set('empty-questline', {
      config: {
        visualStyle: 'normal',
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
        bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
        durationMinutes: 5,
        claimWindowMinutes: 1,
      },
      startedAt: now - 10_000,
      expiresAt: now + 10_000,
      allQuestsCompletedAt: 0,
      quests: [],
      bonusReward: {
        claimed: false,
        rewards: [],
      },
    })

    const { result } = renderHook(() => useAllOffers())
    const entry = result.current.find((item) => item.id === 'empty-questline')!
    expect(entry.progress).toBe(0)
    expect(entry.hasUnclaimedRewards).toBe(false)
    expect(entry.isCompleted).toBe(false)
  })

  it('combines initialization flags across all offer registries', () => {
    chainOfferInit.hasInitialized = true
    questlineInit.hasInitialized = true
    randomRewardInit.hasInitialized = false

    const { result, rerender } = renderHook(() => useOffersInitStatus())

    expect(result.current).toEqual({ hasInitialized: false, userClearedAll: false })

    randomRewardInit.hasInitialized = true
    randomRewardInit.userClearedAll = true
    rerender()

    expect(result.current).toEqual({ hasInitialized: true, userClearedAll: true })
  })
})
