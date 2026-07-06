import { describe, expect, it } from 'vitest'

import { coerceLoadedTemplate } from './types'

describe('coerceLoadedTemplate', () => {
  it('coerces Retool boolean-like template flags', () => {
    const template = coerceLoadedTemplate({
      id: 1,
      is_active: 'true',
      is_time_limited: 1,
      is_hidden: 'false',
      is_test: 'off',
      reward_offer_only: 'on',
    })

    expect(template).toMatchObject({
      isActive: true,
      isTimeLimited: true,
      isHidden: false,
      isTest: false,
      rewardOfferOnly: true,
    })
  })
})
