import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useFlashOfferStore } from '@/app/stores/offers/useFlashOfferStore'
import type { ResolvedFlashOffer, RewardItem } from '@/app/types/flash-offer'

const mockPickRandomFlashOffer = vi.hoisted(() => vi.fn())

vi.mock('@/app/data/getFlashOffers', () => ({
  pickRandomFlashOffer: mockPickRandomFlashOffer,
}))

function makeRewards(): RewardItem[] {
  return [
    { type: 'gc', label: 'Gold Coins', amount: '200K', icon: '/assets/images/icons/goldcoins.webp' },
    { type: 'sc', label: 'Free Sweepstake Coins', amount: '20', icon: '/assets/images/icons/sc.webp' },
  ]
}

function makeOffer(overrides: Partial<ResolvedFlashOffer> = {}): ResolvedFlashOffer {
  return {
    instanceId: 'io_test_2',
    offerCode: 'TEST_OFFER',
    templateCode: 'TEST_OFFER',
    title: 'Quick Deal',
    tagline: 'LIMITED TIME!',
    gcAmount: 200_000,
    scAmount: 20,
    price: 49.99,
    currency: 'USD',
    oldPrice: 99.99,
    rewards: makeRewards(),
    ttlSeconds: 30,
    tier: 2,
    tierIndex: 2,
    lowerBound: 15,
    upperBound: 50,
    campaignCode: 'test-campaign',
    validityWindowHours: 24,
    claimExpirySeconds: 30,
    ...overrides,
  }
}

function setCheckout(offer = makeOffer()): void {
  useFlashOfferStore.setState({
    status: 'checkout',
    offer,
    expiresAt: null,
    pausedRemainingMs: 15_000,
    lastPurchase: null,
  })
}

describe('useFlashOfferStore timer ownership', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-15T12:00:00.000Z'))
    mockPickRandomFlashOffer.mockReturnValue(makeOffer())
    useFlashOfferStore.getState().reset()
  })

  afterEach(() => {
    useFlashOfferStore.getState().reset()
    mockPickRandomFlashOffer.mockReset()
    vi.useRealTimers()
  })

  it('does not let a stale pending callback show a newer pending offer early', () => {
    useFlashOfferStore.getState().triggerEvaluation()
    expect(useFlashOfferStore.getState().status).toBe('pending')

    vi.advanceTimersByTime(400)
    useFlashOfferStore.getState().reset()
    useFlashOfferStore.getState().triggerEvaluation()

    vi.advanceTimersByTime(400)
    expect(useFlashOfferStore.getState().status).toBe('pending')

    vi.advanceTimersByTime(400)
    expect(useFlashOfferStore.getState().status).toBe('showing')
  })

  it('does not let a stale processing callback complete a newer purchase early', () => {
    setCheckout(makeOffer({ price: 49.99, gcAmount: 200_000 }))
    useFlashOfferStore.getState().confirmPurchase()

    vi.advanceTimersByTime(700)
    useFlashOfferStore.getState().reset()
    setCheckout(makeOffer({ price: 9.99, gcAmount: 50_000 }))
    useFlashOfferStore.getState().confirmPurchase()

    vi.advanceTimersByTime(800)
    expect(useFlashOfferStore.getState().status).toBe('processing')
    expect(useFlashOfferStore.getState().lastPurchase).toBeNull()

    vi.advanceTimersByTime(700)
    expect(useFlashOfferStore.getState().status).toBe('purchased')
    expect(useFlashOfferStore.getState().lastPurchase?.price).toBe(9.99)
  })

  it('clears scheduled status reset callbacks when reset runs', () => {
    useFlashOfferStore.setState({
      status: 'showing',
      offer: makeOffer(),
      expiresAt: Date.now() + 30_000,
      pausedRemainingMs: null,
      lastPurchase: null,
    })

    useFlashOfferStore.getState().expire()
    expect(vi.getTimerCount()).toBe(1)

    useFlashOfferStore.getState().reset()
    expect(vi.getTimerCount()).toBe(0)
  })
})
