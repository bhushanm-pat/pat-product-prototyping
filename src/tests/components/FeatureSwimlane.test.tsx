import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { IconSlot } from '@/app/hooks/useIconSlots'
import type { OfferEntry } from '@/app/stores/offers/useOfferSelectors'
import { FeatureSwimlane } from '@/app/components/feature-swimlane'
import { getFeatureIconSrc } from '@/app/components/feature-swimlane/featureIconAssets'
import { renderWithProviders } from '@/tests/test-utils'

function buildOfferEntry(overrides: Partial<OfferEntry> & Pick<OfferEntry, 'id' | 'type'>): OfferEntry {
  return {
    subtype: overrides.type === 'randomReward' ? 'randomReward' : overrides.type === 'questline' ? 'full' : 'chain',
    dialogType:
      overrides.type === 'randomReward' ? 'randomReward' : overrides.type === 'questline' ? 'questline' : 'chainOffer',
    expiresAt: Date.now() + 60_000,
    progress: 0,
    hasUnclaimedRewards: false,
    isExpired: false,
    isCompleted: false,
    startedAt: Date.now(),
    ...overrides,
  }
}

const mockSlots: IconSlot[] = [
  {
    slotId: 'slot-lottery',
    offerId: 'lottery',
    type: 'lottery',
    dialogType: 'lottery',
    offer: null,
  },
  {
    slotId: 'slot-chainOffer-demo',
    offerId: 'chain-demo',
    type: 'chainOffer',
    dialogType: 'chainOffer',
    offer: buildOfferEntry({ id: 'chain-demo', type: 'chainOffer' }),
  },
  {
    slotId: 'slot-chainOffer-second-demo',
    offerId: 'chain-second-demo',
    type: 'chainOffer',
    dialogType: 'chainOffer',
    offer: buildOfferEntry({ id: 'chain-second-demo', type: 'chainOffer' }),
  },
  {
    slotId: 'slot-questline-demo',
    offerId: 'quest-demo',
    type: 'questline',
    dialogType: 'questline',
    offer: buildOfferEntry({ id: 'quest-demo', type: 'questline' }),
  },
  {
    slotId: 'slot-sequential-slim-demo',
    offerId: 'slim-demo',
    type: 'sequentialSlim',
    dialogType: 'sequentialSlimQuest',
    offer: buildOfferEntry({
      id: 'slim-demo',
      type: 'questline',
      subtype: 'sequentialSlim',
      dialogType: 'sequentialSlimQuest',
    }),
  },
  {
    slotId: 'slot-randomReward-demo',
    offerId: 'reward-demo',
    type: 'randomReward',
    dialogType: 'randomReward',
    offer: buildOfferEntry({ id: 'reward-demo', type: 'randomReward' }),
  },
]

vi.mock('@/app/hooks/useIconSlots', () => ({
  useIconSlots: () => mockSlots,
}))

vi.mock('@/app/components/feature-swimlane/DynamicFeatureIcon', () => ({
  DynamicFeatureIcon: ({ slot }: { slot: IconSlot }) => (
    <button type='button' data-testid='mock-feature-icon'>
      {slot.type}:{slot.offerId}
    </button>
  ),
}))

describe('FeatureSwimlane', () => {
  it('keeps active feature icons when loyalty widget is disabled', () => {
    renderWithProviders(<FeatureSwimlane showLoyalty={false} />)

    expect(screen.queryByTestId('feature-swimlane-loyalty-widget')).not.toBeInTheDocument()
    expect(screen.getAllByTestId('mock-feature-icon')).toHaveLength(6)
    expect(screen.getByText('lottery:lottery')).toBeInTheDocument()
    expect(screen.getByText('chainOffer:chain-demo')).toBeInTheDocument()
    expect(screen.getByText('chainOffer:chain-second-demo')).toBeInTheDocument()
    expect(screen.getByText('questline:quest-demo')).toBeInTheDocument()
    expect(screen.getByText('sequentialSlim:slim-demo')).toBeInTheDocument()
    expect(screen.getByText('randomReward:reward-demo')).toBeInTheDocument()
  })

  it('uses the wheel asset for Jackpota and MegaBonanza random rewards', () => {
    expect(getFeatureIconSrc('jackpota', 'randomReward')).toBe(
      '/assets/images/jackpota/feature-icons/rolling-offer.webp',
    )
    expect(getFeatureIconSrc('megabonanza', 'randomReward')).toBe(
      '/assets/images/megabonanza/feature-icons/feature-wheel.webp',
    )
    expect(getFeatureIconSrc('jackpota', 'chainOffer')).toBe('/assets/images/jackpota/feature-icons/mystery-bonus.webp')
    expect(getFeatureIconSrc('megabonanza', 'chainOffer')).toBe(
      '/assets/images/megabonanza/feature-icons/feature-chain.webp',
    )
  })
})
