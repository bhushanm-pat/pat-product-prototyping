import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { MBGameHeader } from '@/app/brands/megabonanza/slots/MBGameHeader'
import { renderWithProviders } from '@/tests/test-utils'

vi.mock('@/app/hooks/useIconSlots', () => ({
  useIconSlots: () => [
    {
      slotId: 'slot-lottery',
      offerId: 'lottery',
      type: 'lottery',
      dialogType: 'lottery',
      offer: null,
    },
    {
      slotId: 'slot-chainOffer-demo',
      offerId: 'demo',
      type: 'chainOffer',
      dialogType: 'chainOffer',
      offer: { id: 'demo', type: 'chainOffer' },
    },
    {
      slotId: 'slot-randomReward-demo',
      offerId: 'reward-demo',
      type: 'randomReward',
      dialogType: 'randomReward',
      offer: { id: 'reward-demo', type: 'randomReward' },
    },
  ],
}))

vi.mock('@/app/components/game/DynamicInPlayIcon', () => ({
  DynamicInPlayIcon: ({ slot }: { slot: { slotId: string } }) => (
    <button type='button' data-testid='mock-in-play-icon'>
      {slot.slotId}
    </button>
  ),
}))

describe('MBGameHeader', () => {
  it('caps in-play feature icons for game-header scanability', () => {
    renderWithProviders(<MBGameHeader gameCode='demo-game' />)

    const icons = screen.getAllByTestId('mock-in-play-icon')
    expect(icons).toHaveLength(2)
    expect(screen.getByText('slot-lottery')).toBeInTheDocument()
    expect(screen.getByText('slot-chainOffer-demo')).toBeInTheDocument()
    expect(screen.queryByText('slot-randomReward-demo')).not.toBeInTheDocument()
  })
})
