import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { PrizeTableItem } from '@/app/types/random-reward'
import { ResultOverlay } from './ResultOverlay'

const PACK_PRIZE: PrizeTableItem = {
  code: 'segment-pack',
  name: 'Diamond Pack',
  rank: 0,
  probability: 1,
  prizes: [
    {
      code: 'pack-diamond',
      featureKey: 'collectible_pack',
      data: { collectiblePackType: 'diamond' },
    },
  ],
}

const FRAME_PRIZE: PrizeTableItem = {
  code: 'segment-frame',
  name: 'Series Frame',
  rank: 0,
  probability: 1,
  prizes: [
    {
      code: 'frame-finisher',
      featureKey: 'avatar_frame',
      data: { avatarFrameId: 'finisher' },
    },
  ],
}

describe('ResultOverlay', () => {
  it('shows collectible pack wins and keeps claim action wired', () => {
    const onClaim = vi.fn()

    render(<ResultOverlay prize={PACK_PRIZE} onClaim={onClaim} onClose={() => {}} />)

    expect(screen.getByText('Diamond Pack')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'CLAIM' }))
    expect(onClaim).toHaveBeenCalledTimes(1)
  })

  it('shows avatar frame wins', () => {
    render(<ResultOverlay prize={FRAME_PRIZE} onClaim={() => {}} onClose={() => {}} />)

    expect(screen.getByText('Series Finisher Frame')).toBeInTheDocument()
  })

  it('uses configured card-pack display names for underscored pack ids', () => {
    render(
      <ResultOverlay
        prize={{
          ...PACK_PRIZE,
          name: 'Royal Pack',
          prizes: [
            {
              code: 'pack-royal-purple',
              featureKey: 'collectible_pack',
              data: { collectiblePackType: 'royal_purple' },
            },
          ],
        }}
        onClaim={() => {}}
        onClose={() => {}}
      />,
    )

    expect(screen.getByText('Royal Purple Pack')).toBeInTheDocument()
  })
})
