import { describe, expect, it } from 'vitest'

import { coerceItem } from './itemCoerce'

describe('coerceItem', () => {
  it('hydrates FREE items from content reward codes and drops typed content rows', () => {
    const item = coerceItem({
      type: 'FREE',
      position: '2',
      name: 'Free step',
      content: [
        { type: 'GC', rewardCode: 'reward-a' },
        { type: 'SC', rewardCode: 'reward-a' },
        { type: 'UNKNOWN', rewardCode: 'reward-b' },
      ],
      images: { locked: '/locked.webp', unlocked: null, claimed: '/claimed.webp' },
      buttonImages: { default_image: '/button.webp' },
    })

    expect(item).toMatchObject({
      type: 'FREE',
      position: 2,
      name: 'Free step',
      rewardCodes: ['reward-a', 'reward-b'],
      content: [],
      images: { locked: '/locked.webp', unlocked: null, claimed: '/claimed.webp' },
      buttonImages: { defaultImage: '/button.webp', hover: null, active: null, disabled: null, claimed: null },
    })
  })

  it('normalises PURCHASE content to one PURCHASE_OFFER row with a picked offer code', () => {
    const item = coerceItem({
      type: 'PURCHASE',
      content: [
        { type: 'SC', rewardCode: 'ignored-free-code' },
        { type: 'GC', purchaseOfferTemplateCode: 'starter-pack', randomRewardIds: ['12', 'bad', 14] },
      ],
    })

    expect(item.type).toBe('PURCHASE')
    expect(item.rewardCodes).toEqual([])
    expect(item.content).toEqual([
      {
        id: null,
        code: null,
        type: 'PURCHASE_OFFER',
        randomRewardIds: [12, 14],
        purchaseOfferTemplateCode: 'starter-pack',
        rewardCode: null,
        thirdPartyRewardCode: null,
      },
    ])
  })

  it('emits a blank PURCHASE_OFFER row when purchase content is missing', () => {
    const item = coerceItem({ type: 'MULTIPLE_PURCHASE', content: [] })

    expect(item.content).toEqual([
      {
        id: null,
        code: null,
        type: 'PURCHASE_OFFER',
        randomRewardIds: [],
        purchaseOfferTemplateCode: null,
        rewardCode: null,
        thirdPartyRewardCode: null,
      },
    ])
  })
})
