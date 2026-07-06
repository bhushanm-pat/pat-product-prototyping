import { describe, expect, it } from 'vitest'

import { validateReward } from './rewardValidation'
import type { RewardListValidationConfig } from './validationTypes'

const config: RewardListValidationConfig = {
  maxRandomRewards: 3,
  gcMax: 10_000_000,
  scMax: 10_000,
}

describe('reward atom validation', () => {
  it('applies provider-specific zero-bet rules to free spins and fallbacks', () => {
    const errors = validateReward(
      {
        type: 'free_spin',
        rewardCode: null,
        name: null,
        rank: 1,
        count: 1,
        gameCode: 'game-a',
        supplierCode: 'netgaming',
        bonusCodePrefix: 'FS',
        betValue: '0',
        betLevel: 1,
        fallbacks: [
          {
            type: 'free_spin',
            count: 1,
            gameCode: 'game-b',
            supplierCode: 'other',
            bonusCodePrefix: 'FB',
            betValue: '0',
            betLevel: 1,
          },
        ],
      },
      config,
    )

    expect(errors.fallbacks?.get(0)?.betValue).toBe(
      'Bet value cannot be 0 for providers other than Bgaming or Netgaming.',
    )
  })

  it('gates conditional reward families by brand allowlist', () => {
    expect(
      validateReward(
        { type: 'usd', rewardCode: null, name: null, rank: 1, amount: '10' },
        { ...config, brandName: 'playfame', usdAllowedBrands: ['jokio'] },
      ).amount,
    ).toBe('USD reward type is only available for brands jokio.')
  })

  it('validates meta-game progress icon protocol and required payload fields', () => {
    expect(
      validateReward(
        {
          type: 'meta_game_progress_points',
          rewardCode: null,
          name: null,
          rank: 1,
          gameType: '',
          templateCode: 'template-a',
          progressPoints: '0',
          progressUnitName: '',
          progressUnitIcon: 'http://asset.example/icon.webp',
        },
        config,
      ),
    ).toMatchObject({
      gameType: 'Game type is required.',
      progressPoints: 'Progress points must be 1–2147483647.',
      progressUnitName: 'Progress unit name is required.',
      progressUnitIcon: 'Progress unit icon must start with https://.',
    })
  })
})
