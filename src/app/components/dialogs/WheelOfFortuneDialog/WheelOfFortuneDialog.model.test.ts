import { describe, expect, it } from 'vitest'
import type { PrizeTable } from '@/app/types/random-reward'
import {
  formatWheelCurrencyValue,
  getWheelOfFortunePrizeIcons,
  getWheelOfFortuneSegmentData,
} from './WheelOfFortuneDialog.model'

describe('WheelOfFortuneDialog.model', () => {
  it('formats wheel currency values with production-style compact suffixes', () => {
    expect([
      formatWheelCurrencyValue(500),
      formatWheelCurrencyValue(1000),
      formatWheelCurrencyValue(1500),
      formatWheelCurrencyValue(25000),
      formatWheelCurrencyValue(1_500_000),
      formatWheelCurrencyValue(2_000_000),
    ]).toEqual(['500', '1K', '1.5K', '25K', '1.5M', '2M'])
  })

  it('converts ranked single-prize segments into canvas entries', () => {
    const prizeTable: PrizeTable = {
      code: 'single-prize-table',
      items: [
        {
          code: 'lose',
          name: 'Better luck',
          rank: 2,
          probability: 1,
          prizes: [{ code: 'no-win', featureKey: 'no_win' }],
        },
        {
          code: 'sc',
          name: 'SC prize',
          rank: 0,
          probability: 1,
          prizes: [{ code: 'sc-150', featureKey: 'sc', data: { scAmount: 1.5 } }],
        },
        {
          code: 'spins',
          name: 'Free spins',
          rank: 1,
          probability: 1,
          prizes: [
            {
              code: 'fs-10',
              featureKey: 'free_spin',
              data: { freeSpinsPrizeInfo: { bonusCode: 'fs', productCode: 'slot', count: 10 } },
            },
          ],
        },
      ],
    }

    expect(getWheelOfFortuneSegmentData(prizeTable)).toEqual([['SC 1.5'], ['10', 'SPINS'], ['NO', 'WIN']])
  })

  it('puts XP first and length-sorts text entries for multi-prize segments', () => {
    const prizeTable: PrizeTable = {
      code: 'multi-prize-table',
      items: [
        {
          code: 'combo',
          name: 'Combo',
          rank: 0,
          probability: 1,
          prizes: [
            { code: 'gc-25000', featureKey: 'gc', data: { gcAmount: 25000 } },
            {
              code: 'fs-10',
              featureKey: 'free_spin',
              data: { freeSpinsPrizeInfo: { bonusCode: 'fs', productCode: 'slot', count: 10 } },
            },
            { code: 'xp-100', featureKey: 'xp_variant', data: { xpAmount: 100 } },
          ],
        },
      ],
    }

    expect(getWheelOfFortuneSegmentData(prizeTable)).toEqual([
      [{ text: '100', image: 'xp_variant', fallbackText: 'XP' }, '10 SPINS', 'GC 25K'],
    ])
  })

  it('maps default result-overlay prize icons', () => {
    const icons = getWheelOfFortunePrizeIcons()
    expect(Object.keys(icons).sort()).toEqual(['freeSpins', 'gc', 'purchase', 'sc'])
    expect(Object.values(icons).every((src) => src.length > 0)).toBe(true)
  })

  it('maps MegaBonanza result-overlay coin and free-spins prize icons', () => {
    const icons = getWheelOfFortunePrizeIcons('megabonanza')

    expect(icons.gc).toBe('/assets/images/megabonanza/dialogs/reward-gc.png')
    expect(icons.sc).toBe('/assets/images/megabonanza/dialogs/reward-sc.png')
    expect(icons.freeSpins).toBe('/assets/images/megabonanza/dialogs/reward-free-spins.png')
  })
})
