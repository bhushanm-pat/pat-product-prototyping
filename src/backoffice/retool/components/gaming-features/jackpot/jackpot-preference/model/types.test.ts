import { describe, expect, it } from 'vitest'

import { coerceEmbeddedTier } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/model/types'

describe('coerceEmbeddedTier', () => {
  it('projects Retool tier rows and rejects rows without a finite id', () => {
    expect(coerceEmbeddedTier(null)).toBeNull()
    expect(coerceEmbeddedTier({ id: 'not-a-number' })).toBeNull()
    expect(coerceEmbeddedTier({ id: '' })).toBeNull()
    expect(coerceEmbeddedTier({ id: [12] })).toBeNull()

    expect(
      coerceEmbeddedTier({
        id: '12',
        inactive: 1,
        type: 'progressive',
        chance: '0.25',
        contribution_stake: '10.00',
        next_contribution_stake: '20.00',
        seed: '100.00',
        title: 'Major',
        rank: '2',
      }),
    ).toEqual({
      id: 12,
      inactive: true,
      type: 'progressive',
      chance: '0.25',
      contributionStake: '10.00',
      nextContributionStake: '20.00',
      seed: '100.00',
      title: 'Major',
      rank: 2,
    })

    expect(coerceEmbeddedTier({ id: '13', inactive: 'false' })?.inactive).toBe(false)
    expect(coerceEmbeddedTier({ id: '13', rank: ['2'] })?.rank).toBeNull()
  })
})
