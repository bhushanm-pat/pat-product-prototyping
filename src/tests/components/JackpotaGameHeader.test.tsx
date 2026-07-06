import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { JackpotaGameHeader } from '@/app/brands/jackpota/slots/JackpotaGameHeader'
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
      slotId: 'slot-randomReward-demo',
      offerId: 'reward-demo',
      type: 'randomReward',
      dialogType: 'randomReward',
      offer: { id: 'reward-demo', type: 'randomReward' },
    },
    {
      slotId: 'slot-chainOffer-demo',
      offerId: 'demo',
      type: 'chainOffer',
      dialogType: 'chainOffer',
      offer: { id: 'demo', type: 'chainOffer' },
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

describe('JackpotaGameHeader', () => {
  it('caps in-play monetisation icons for game-header scanability', () => {
    renderWithProviders(<JackpotaGameHeader gameCode='demo-game' />)

    const icons = screen.getAllByTestId('mock-in-play-icon')

    expect(screen.getByTestId('jackpota-game-header-get-coins-icon')).toHaveAttribute(
      'src',
      '/assets/images/jackpota/icons/gift_icon_mobile.png',
    )
    expect(icons).toHaveLength(2)
    expect(screen.getByText('slot-lottery')).toBeInTheDocument()
    expect(screen.getByText('slot-randomReward-demo')).toBeInTheDocument()
    expect(screen.queryByText('slot-chainOffer-demo')).not.toBeInTheDocument()
  })
})
