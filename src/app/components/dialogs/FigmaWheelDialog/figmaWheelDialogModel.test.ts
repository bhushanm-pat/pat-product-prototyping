import { describe, expect, it } from 'vitest'
import type { PrizeTableItem } from '@/app/types/random-reward'
import {
  formatWheelPrizeValue,
  getPurchaseOfferDiscountPercent,
  getResultViewMode,
  prizeToRewardRows,
} from '@/app/components/dialogs/FigmaWheelDialog/figmaWheelDialogModel'

function item(prizes: PrizeTableItem['prizes']): PrizeTableItem {
  return { code: 'item', name: 'Item', rank: 0, probability: 1, prizes }
}

describe('figmaWheelDialogModel', () => {
  it('resolves result view modes', () => {
    expect(getResultViewMode(item([]))).toBe('No Win')
    expect(getResultViewMode(item([{ code: 'no', featureKey: 'no_win' }]))).toBe('No Win')
    expect(getResultViewMode(item([{ code: 'purchase', featureKey: 'purchase_offer' }]))).toBe('Win Purchase')
    expect(getResultViewMode(item([{ code: 'gc', featureKey: 'gc' }]))).toBe('Win Free')
  })

  it('formats values with uppercase compact suffixes', () => {
    expect(formatWheelPrizeValue(999)).toBe('999')
    expect(formatWheelPrizeValue(1500)).toBe('1.5K')
    expect(formatWheelPrizeValue(1000000)).toBe('1M')
  })

  it('builds reward rows for coin, spin, xp, pack, frame, and avatar prizes', () => {
    expect(
      prizeToRewardRows(
        item([
          { code: 'gc', featureKey: 'gc', data: { gcAmount: 1000 } },
          { code: 'sc', featureKey: 'sc', data: { scAmount: 5 } },
          {
            code: 'spins',
            featureKey: 'free_spin',
            data: { freeSpinsPrizeInfo: { bonusCode: 'b', productCode: 'p', count: 10 } },
          },
          { code: 'xp', featureKey: 'xp_variant', data: { xpAmount: 25, variantName: 'Stars' } },
          { code: 'pack', featureKey: 'collectible_pack', data: { collectiblePackType: 'diamond' } },
          { code: 'frame', featureKey: 'avatar_frame', data: { avatarFrameId: 'gold' } },
          { code: 'avatar', featureKey: 'avatar', data: { avatarId: 'ranger' } },
        ]),
      ),
    ).toEqual([
      { type: 'gcsc', gcValue: '1K', scValue: '5' },
      { type: 'freeSpins', value: '10' },
      { type: 'xp', value: '25', label: 'Stars' },
      { type: 'pack', value: '1', label: 'Diamond Pack' },
      { type: 'frame', value: '1', label: 'Series Finisher Frame' },
      { type: 'avatar', value: '1', label: 'Ginger Laughing' },
    ])
  })

  it('extracts purchase discount percent safely', () => {
    expect(getPurchaseOfferDiscountPercent(undefined)).toBe(0)
    expect(getPurchaseOfferDiscountPercent(item([{ code: 'purchase', featureKey: 'purchase_offer', data: {} }]))).toBe(
      0,
    )
    expect(
      getPurchaseOfferDiscountPercent(
        item([
          {
            code: 'purchase',
            featureKey: 'purchase_offer',
            data: { purchaseOfferInfo: { offerTemplateCode: 'offer', discount: 30 } },
          },
        ]),
      ),
    ).toBe(30)
  })
})
