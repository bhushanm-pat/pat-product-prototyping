import { describe, expect, it, beforeEach } from 'vitest'

import { routeCosmeticRewards } from '@/app/rewards/cosmeticRewards'
import { useCosmeticsStore } from '@/app/stores/features/prototypes/useCosmeticsStore'

describe('cosmetic reward routing', () => {
  beforeEach(() => {
    useCosmeticsStore.getState().reset()
  })

  it('routes avatar-frame rewards into cosmetics facts', () => {
    const routed = routeCosmeticRewards([{ type: 'AVATAR_FRAME', frameId: 'top10' }], { brandId: 'megabonanza' })

    expect(routed).toBe(1)
    expect(useCosmeticsStore.getState().facts.megabonanza).toEqual({ bankedResult: true, bestRank: 10 })
  })
})
