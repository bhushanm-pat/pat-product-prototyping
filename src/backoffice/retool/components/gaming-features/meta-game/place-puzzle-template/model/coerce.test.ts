import { describe, expect, it } from 'vitest'

import { coerceLoadedTemplate } from './coerce'

describe('place puzzle template coerce', () => {
  it('coerces levels, draft rewards, and action targets from loaded payloads', () => {
    const template = coerceLoadedTemplate({
      action_targets: [{ type: 'url', url: '/promo/place-puzzle' }, { type: 'removed' }],
      code: 'place-puzzle-weekend',
      levels: [
        null,
        {
          level: 2,
          name: 'Second puzzle',
          reward_details: [{ name: 'Coins', rewardCode: 'coins-1', type: 'gc_coin' }],
          size: 9,
        },
      ],
    })

    expect(template?.levels).toHaveLength(1)
    expect(template?.levels[0]).toMatchObject({
      draftRewards: [{ name: 'Coins', rank: 0, rewardCode: 'coins-1', type: 'gc_coin' }],
      level: 2,
      name: 'Second puzzle',
      rewardCodes: [],
      size: 6,
    })
    expect(template?.actionTargets.find((target) => target.type === 'URL')).toEqual({
      offerCode: null,
      templateCode: null,
      type: 'URL',
      url: '/promo/place-puzzle',
    })
  })
})
