import { describe, expect, it } from 'vitest'

import { blankItem, blankOffer, type ChainOfferItem } from './types'
import {
  blankItemForAppend,
  hasMixedMultiplePurchaseMode,
  itemTypeOptionsFor,
  parseItemType,
  switchItemTypePatch,
} from './itemTypeMode'

function item(overrides: Partial<ChainOfferItem> = {}): ChainOfferItem {
  return {
    ...blankItem(1),
    ...overrides,
  }
}

describe('chain-offer item type mode', () => {
  it('disables multiple-purchase options only when other items block the mode', () => {
    const items = [item({ type: 'FREE' }), item({ type: 'MULTIPLE_PURCHASE' })]

    expect(itemTypeOptionsFor(items, 0)).toEqual([
      { value: 'FREE', label: 'Free', disabled: true },
      { value: 'PURCHASE', label: 'Purchase', disabled: true },
      { value: 'MULTIPLE_PURCHASE', label: 'Multiple purchase', disabled: false },
    ])
    expect(itemTypeOptionsFor(items, 1)).toEqual([
      { value: 'FREE', label: 'Free', disabled: false },
      { value: 'PURCHASE', label: 'Purchase', disabled: false },
      { value: 'MULTIPLE_PURCHASE', label: 'Multiple purchase', disabled: true },
    ])
    expect(hasMixedMultiplePurchaseMode(items)).toBe(true)
  })

  it('appends multiple-purchase items when every existing item is multiple-purchase', () => {
    const next = blankItemForAppend([item({ type: 'MULTIPLE_PURCHASE' })])

    expect(next.type).toBe('MULTIPLE_PURCHASE')
    expect(next.content).toEqual([blankOffer('PURCHASE_OFFER')])
  })

  it('parses unknown select values as FREE', () => {
    expect(parseItemType('PURCHASE')).toBe('PURCHASE')
    expect(parseItemType('MULTIPLE_PURCHASE')).toBe('MULTIPLE_PURCHASE')
    expect(parseItemType('unexpected')).toBe('FREE')
  })

  it('clears purchase content when switching an item to FREE', () => {
    expect(
      switchItemTypePatch(
        item({
          type: 'PURCHASE',
          content: [{ ...blankOffer('PURCHASE_OFFER'), purchaseOfferTemplateCode: 'offer-1' }],
        }),
        'FREE',
      ),
    ).toEqual({ type: 'FREE', content: [] })
  })

  it('seeds purchase content and clears free reward staging when switching to a purchase type', () => {
    const patch = switchItemTypePatch(
      item({
        type: 'FREE',
        rewardCodes: ['reward-1'],
        draftRewards: [{ type: 'gc_coin', rewardCode: null, name: null, rank: 1, gcAmount: '100' }],
        content: [{ ...blankOffer('GC'), id: 5, code: 'legacy-row', purchaseOfferTemplateCode: 'offer-1' }],
      }),
      'MULTIPLE_PURCHASE',
    )

    expect(patch).toEqual({
      type: 'MULTIPLE_PURCHASE',
      content: [
        {
          ...blankOffer('PURCHASE_OFFER'),
          id: 5,
          code: 'legacy-row',
          type: 'PURCHASE_OFFER',
          purchaseOfferTemplateCode: 'offer-1',
        },
      ],
      draftRewards: [],
      rewardCodes: [],
    })
  })
})
