import { describe, expect, it } from 'vitest'

import { GAMIFICATION_TARGET_BRANDS, PROFILE_IDENTITY_CONFIGS } from '@/shared/gamification/profileIdentity'

describe('profile identity brand parity', () => {
  it('targets the four frontend mock casino brands', () => {
    expect(GAMIFICATION_TARGET_BRANDS).toEqual(['megabonanza', 'jackpota', 'spindoo', 'ace'])
  })

  it('has active identity config for every target brand', () => {
    const activeConfigBrands = PROFILE_IDENTITY_CONFIGS.filter((config) => config.status === 'active').map(
      (config) => config.brandId,
    )

    expect(activeConfigBrands).toEqual(GAMIFICATION_TARGET_BRANDS)
  })
})
