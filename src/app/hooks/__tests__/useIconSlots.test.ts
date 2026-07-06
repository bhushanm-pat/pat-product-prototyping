import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buildIconSlots, useIconSlots } from '@/app/hooks/useIconSlots'
import type { ActiveQuestline } from '@/app/questline-simulator/types'
import type { OfferEntry } from '@/app/stores/offers/useOfferSelectors'
import type { QualificationPeriod } from '@/app/types/lottery'
import { nth } from '@/tests/setup'

let mockOffers: OfferEntry[] = []
let mockCurrentPeriod: QualificationPeriod | null = null
const mockQuestlineItems = new Map<string, ActiveQuestline>()
const mockShouldShowQuestlineIcon = vi.hoisted(() => vi.fn(() => true))

vi.mock('@/app/stores/offers/useOfferSelectors', () => ({
  useAllOffers: () => mockOffers,
}))

vi.mock('@/app/questline-simulator/stores/useQuestlineRegistry', () => ({
  useQuestlineRegistry: (selector: (state: { items: Map<string, ActiveQuestline> }) => unknown) =>
    selector({ items: mockQuestlineItems }),
}))

vi.mock('@/app/questline-simulator/utils/getQuestlineEntryStatus', () => ({
  shouldShowQuestlineIcon: mockShouldShowQuestlineIcon,
}))

vi.mock('@/app/stores/features/useLotteryStore', () => ({
  useLotteryStore: (selector: (state: { currentPeriod: QualificationPeriod | null }) => unknown) =>
    selector({ currentPeriod: mockCurrentPeriod }),
}))

function buildChainOffer(id: string, isExpired: boolean, isCompleted = false): OfferEntry {
  return {
    id,
    type: 'chainOffer',
    subtype: 'chain',
    dialogType: 'chainOffer',
    expiresAt: Date.now() + 60_000,
    progress: 0,
    hasUnclaimedRewards: false,
    isExpired,
    isCompleted,
    startedAt: Date.now(),
  }
}

function buildRandomReward(id: string, isExpired: boolean, isCompleted = false): OfferEntry {
  return {
    id,
    type: 'randomReward',
    subtype: 'randomReward',
    dialogType: 'randomReward',
    expiresAt: Date.now() + 60_000,
    progress: 0,
    hasUnclaimedRewards: false,
    isExpired,
    isCompleted,
    startedAt: Date.now(),
  }
}

function buildQuestlineOffer(id: string, subtype: OfferEntry['subtype'] = 'full'): OfferEntry {
  return {
    id,
    type: 'questline',
    subtype,
    dialogType: subtype === 'simple' ? 'simpleQuest' : 'questline',
    expiresAt: Date.now() + 60_000,
    progress: 0,
    hasUnclaimedRewards: false,
    isExpired: false,
    isCompleted: false,
    startedAt: Date.now(),
  }
}

function buildFigmaChainOffer(id: string, dialogType: OfferEntry['dialogType']): OfferEntry {
  return {
    ...buildChainOffer(id, false),
    subtype: 'figmaChainOffer',
    dialogType,
  }
}

const currentPeriod: QualificationPeriod = {
  id: 'period-1',
  startTime: 0,
  endTime: 60_000,
}

describe('useIconSlots', () => {
  beforeEach(() => {
    mockOffers = []
    mockCurrentPeriod = null
    mockQuestlineItems.clear()
    mockShouldShowQuestlineIcon.mockReset()
    mockShouldShowQuestlineIcon.mockReturnValue(true)
  })

  it('keeps slotId stable for unchanged offers when other offers become hidden', () => {
    mockOffers = [buildChainOffer('offer-a', false), buildChainOffer('offer-b', false)]

    const { result, rerender } = renderHook(() => useIconSlots())
    const firstSlotId = result.current.find((slot) => slot.offerId === 'offer-b')?.slotId

    mockOffers = [buildChainOffer('offer-a', true), buildChainOffer('offer-b', false)]
    rerender()

    const secondSlotId = result.current.find((slot) => slot.offerId === 'offer-b')?.slotId
    expect(secondSlotId).toBe(firstSlotId)
  })

  it('returns empty array when no offers exist', () => {
    mockOffers = []
    const { result } = renderHook(() => useIconSlots())
    expect(result.current).toHaveLength(0)
  })

  it('hides expired chain offers', () => {
    mockOffers = [buildChainOffer('expired', true), buildChainOffer('active', false)]

    const { result } = renderHook(() => useIconSlots())
    const ids = result.current.map((s) => s.offerId)

    expect(ids).not.toContain('expired')
    expect(ids).toContain('active')
  })

  it('hides completed chain offers', () => {
    mockOffers = [buildChainOffer('completed', false, true), buildChainOffer('active', false)]

    const { result } = renderHook(() => useIconSlots())
    const ids = result.current.map((s) => s.offerId)

    expect(ids).not.toContain('completed')
    expect(ids).toContain('active')
  })

  it('hides expired random rewards', () => {
    mockOffers = [buildRandomReward('rr-expired', true), buildRandomReward('rr-active', false)]

    const { result } = renderHook(() => useIconSlots())
    const ids = result.current.map((s) => s.offerId)

    expect(ids).not.toContain('rr-expired')
    expect(ids).toContain('rr-active')
  })

  it('hides claimed (completed) random rewards', () => {
    mockOffers = [buildRandomReward('rr-claimed', false, true), buildRandomReward('rr-active', false)]

    const { result } = renderHook(() => useIconSlots())
    const ids = result.current.map((s) => s.offerId)

    expect(ids).not.toContain('rr-claimed')
    expect(ids).toContain('rr-active')
  })

  it('maps chain offer subtype to chainOffer slot type', () => {
    mockOffers = [buildChainOffer('co-1', false)]

    const { result } = renderHook(() => useIconSlots())
    expect(nth(result.current, 0).type).toBe('chainOffer')
    expect(nth(result.current, 0).dialogType).toBe('chainOffer')
  })

  it('maps randomReward subtype to randomReward slot type', () => {
    mockOffers = [buildRandomReward('rr-1', false)]

    const { result } = renderHook(() => useIconSlots())
    expect(nth(result.current, 0).type).toBe('randomReward')
    expect(nth(result.current, 0).dialogType).toBe('randomReward')
  })

  it('generates stable slotId from offer type and id', () => {
    mockOffers = [buildChainOffer('my-offer', false)]

    const { result } = renderHook(() => useIconSlots())
    expect(nth(result.current, 0).slotId).toBe('slot-chainOffer-my-offer')
  })

  it('includes all active offers in order', () => {
    mockOffers = [buildChainOffer('a', false), buildRandomReward('b', false), buildChainOffer('c', false)]

    const { result } = renderHook(() => useIconSlots())
    expect(result.current.map((s) => s.offerId)).toEqual(['a', 'b', 'c'])
  })
})

describe('buildIconSlots', () => {
  beforeEach(() => {
    mockShouldShowQuestlineIcon.mockReset()
    mockShouldShowQuestlineIcon.mockReturnValue(true)
  })

  it('adds the lottery slot before projected offers when a current period exists', () => {
    const slots = buildIconSlots({
      offers: [buildChainOffer('offer-a', false)],
      questlines: new Map(),
      currentPeriod,
      showInactive: true,
    })

    expect(slots.map((slot) => slot.offerId)).toEqual(['lottery', 'offer-a'])
  })

  it('delegates questline visibility to shouldShowQuestlineIcon with showInactive', () => {
    const questline = {} as ActiveQuestline
    const questlines = new Map([['questline-a', questline]])
    mockShouldShowQuestlineIcon.mockReturnValue(false)

    const slots = buildIconSlots({
      offers: [buildQuestlineOffer('questline-a')],
      questlines,
      currentPeriod: null,
      showInactive: false,
    })

    expect(slots).toEqual([])
    expect(mockShouldShowQuestlineIcon).toHaveBeenCalledWith(questline, false)
  })

  it('hides questline offers missing from the questline registry', () => {
    const slots = buildIconSlots({
      offers: [buildQuestlineOffer('missing-questline')],
      questlines: new Map(),
      currentPeriod: null,
      showInactive: true,
    })

    expect(slots).toEqual([])
    expect(mockShouldShowQuestlineIcon).not.toHaveBeenCalled()
  })

  it('trusts the offer dialog type for figma chain offers', () => {
    const slots = buildIconSlots({
      offers: [buildFigmaChainOffer('figma-chain-a', 'chainOffer')],
      questlines: new Map(),
      currentPeriod: null,
      showInactive: true,
    })

    expect(nth(slots, 0).type).toBe('figmaChainOffer')
    expect(nth(slots, 0).dialogType).toBe('chainOffer')
  })
})
