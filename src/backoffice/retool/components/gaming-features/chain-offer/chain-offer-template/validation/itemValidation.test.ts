import { describe, expect, it } from 'vitest'

import { blankItem, blankOffer, type ChainOfferItem } from '../model/types'
import { assignItemErrors, hasItemErrors, validateItem } from './itemValidation'

function item(overrides: Partial<ChainOfferItem> = {}): ChainOfferItem {
  return {
    ...blankItem(1),
    ...overrides,
  }
}

describe('chain-offer item validation', () => {
  it('requires a FREE item to carry a saved reward code or draft reward atom', () => {
    expect(validateItem(item({ type: 'FREE', rewardCodes: [], draftRewards: [] }))).toEqual({
      freeOfferRequired: 'FREE items require at least one reward.',
    })

    expect(hasItemErrors(validateItem(item({ type: 'FREE', rewardCodes: ['reward-1'] })))).toBe(false)
  })

  it('validates draft reward atoms on FREE items', () => {
    const errors = validateItem(
      item({
        type: 'FREE',
        draftRewards: [{ type: 'gc_coin', rewardCode: null, name: null, rank: 1, gcAmount: '' }],
      }),
    )

    expect(errors.rewardErrors?.perReward.get(0)?.gcAmount).toBe('GC amount is required.')
  })

  it('requires purchase offer codes on PURCHASE items', () => {
    expect(validateItem(item({ type: 'PURCHASE', content: [blankOffer('PURCHASE_OFFER')] }))).toEqual({
      purchaseOfferRequired: 'Pick a purchase offer template.',
    })
  })

  it('requires per-state images for figma map items', () => {
    expect(validateItem(item({ type: 'FREE', rewardCodes: ['reward-1'], images: null }), true)).toEqual({
      offerImagesRequired: 'Figma map requires locked, unlocked and claimed offer images.',
    })
  })

  it('detects duplicate purchase offers in multiple-purchase templates', () => {
    const errors = { itemErrors: new Map<number, ReturnType<typeof validateItem>>() }
    const content = [{ ...blankOffer('PURCHASE_OFFER'), purchaseOfferTemplateCode: 'offer-1' }]

    assignItemErrors(
      errors,
      [item({ type: 'MULTIPLE_PURCHASE', content }), item({ type: 'MULTIPLE_PURCHASE', content })],
      false,
    )

    expect(errors.itemErrors.get(1)?.purchaseOfferDuplicate).toBe(
      'This purchase offer is already used by another item in this multiple-purchase template.',
    )
  })
})
