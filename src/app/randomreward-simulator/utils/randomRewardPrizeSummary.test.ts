import { describe, expect, it } from 'vitest'
import type { Prize } from '@/app/types/random-reward'
import { summarizeRandomRewardPrizes } from '@/app/randomreward-simulator/utils/randomRewardPrizeSummary'

describe('randomRewardPrizeSummary', () => {
  it('summarizes currency, spins, xp, purchase offers, and cosmetic labels', () => {
    const prizes: Prize[] = [
      { code: 'gc-1', featureKey: 'gc', data: { gcAmount: 1000 } },
      { code: 'gc-2', featureKey: 'gc', data: { gcAmount: 500 } },
      { code: 'sc', featureKey: 'sc', data: { scAmount: 3 } },
      {
        code: 'spins',
        featureKey: 'free_spin',
        data: { freeSpinsPrizeInfo: { bonusCode: 'bonus', productCode: 'slot', provider: 'Pragmatic', count: 10 } },
      },
      { code: 'xp', featureKey: 'xp_variant', data: { xpAmount: 25, variantName: 'Stars' } },
      {
        code: 'purchase',
        featureKey: 'purchase_offer',
        data: { purchaseOfferInfo: { offerTemplateCode: 'offer', discount: 30, price: 9.99 } },
      },
      { code: 'pack', featureKey: 'collectible_pack', data: { collectiblePackType: 'royal_purple' } },
      { code: 'frame', featureKey: 'avatar_frame', data: { avatarFrameId: 'finisher' } },
      { code: 'avatar', featureKey: 'avatar', data: { avatarId: 'ranger' } },
    ]

    expect(summarizeRandomRewardPrizes(prizes)).toMatchObject({
      hasWon: true,
      gc: 1500,
      sc: 3,
      freeSpins: { count: 10, provider: 'Pragmatic' },
      xp: { amount: 25, name: 'Stars' },
      purchaseOffer: { discount: 30, price: 9.99 },
      cosmeticLabels: ['Royal Purple Pack', 'Series Finisher Frame', 'Ginger Laughing'],
    })
  })

  it('treats no-win and empty prize lists as not won', () => {
    expect(summarizeRandomRewardPrizes([]).hasWon).toBe(false)
    expect(summarizeRandomRewardPrizes([{ code: 'no', featureKey: 'no_win' }]).hasWon).toBe(false)
  })

  it('aggregates repeated free-spin and xp prizes', () => {
    expect(
      summarizeRandomRewardPrizes([
        {
          code: 'spins-1',
          featureKey: 'free_spin',
          data: { freeSpinsPrizeInfo: { bonusCode: 'a', productCode: 'slot', count: 5 } },
        },
        {
          code: 'spins-2',
          featureKey: 'free_spin',
          data: { freeSpinsPrizeInfo: { bonusCode: 'b', productCode: 'slot', count: 8 } },
        },
        { code: 'xp-1', featureKey: 'xp_variant', data: { xpAmount: 10 } },
        { code: 'xp-2', featureKey: 'xp_variant', data: { xpAmount: 15, variantName: 'Stars' } },
      ]),
    ).toMatchObject({
      freeSpins: { count: 13 },
      xp: { amount: 25, name: 'Stars' },
    })
  })
})
