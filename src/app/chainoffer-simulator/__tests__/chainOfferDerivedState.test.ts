import { describe, expect, it } from 'vitest'
import { DEFAULT_CHAIN_OFFER_CONFIG } from '@/app/chainoffer-simulator/constants'
import type { ActiveChainOffer, ActiveMapItem } from '@/app/chainoffer-simulator/types'
import {
  calculateChainOfferProgress,
  hasClaimableChainOfferReward,
  hasUnlockedChainOfferItem,
} from '@/app/chainoffer-simulator/utils/chainOfferDerivedState'

function createItem(id: string, status: ActiveMapItem['status']): ActiveMapItem {
  return {
    id,
    name: `Item ${id}`,
    position: Number(id),
    type: 'FREE',
    status,
    rewards: [],
    backgroundImage: '',
  }
}

function createOffer(overrides: Partial<ActiveChainOffer> = {}): ActiveChainOffer {
  const now = Date.UTC(2026, 5, 7, 15)

  return {
    config: DEFAULT_CHAIN_OFFER_CONFIG,
    startedAt: now - 10_000,
    expiresAt: now + 10_000,
    items: [createItem('1', 'UNLOCKED'), createItem('2', 'LOCKED')],
    completed: false,
    ...overrides,
  }
}

describe('chainOfferDerivedState', () => {
  it('calculates claimed-item progress', () => {
    const offer = createOffer({
      items: [createItem('1', 'CLAIMED'), createItem('2', 'UNLOCKED'), createItem('3', 'LOCKED')],
    })

    expect(calculateChainOfferProgress(offer)).toBe(33)
  })

  it('returns zero progress for empty offers', () => {
    expect(calculateChainOfferProgress(createOffer({ items: [] }))).toBe(0)
  })

  it('detects unlocked items independently from offer lifecycle', () => {
    expect(hasUnlockedChainOfferItem(createOffer({ completed: true }))).toBe(true)
    expect(hasUnlockedChainOfferItem(createOffer({ items: [createItem('1', 'LOCKED')] }))).toBe(false)
  })

  it('only reports claimable rewards for active incomplete offers', () => {
    const now = Date.UTC(2026, 5, 7, 15)

    expect(hasClaimableChainOfferReward(createOffer({ expiresAt: now + 1 }), now)).toBe(true)
    expect(hasClaimableChainOfferReward(createOffer({ completed: true, expiresAt: now + 1 }), now)).toBe(false)
    expect(hasClaimableChainOfferReward(createOffer({ expiresAt: now - 1 }), now)).toBe(false)
  })
})
