import { describe, expect, it } from 'vitest'

import { coerceMilestone, coercePlacement, coerceQuest } from './questCoerce'

describe('questline quest coercion', () => {
  it('coerces defaulted numeric Retool cells from strings', () => {
    expect(coerceQuest({ ranking: '4', unitsToCompletion: '12' })).toMatchObject({
      ranking: 4,
      unitsToCompletion: 12,
    })
    expect(coerceMilestone({ progressRequiredPercentage: '75' })).toMatchObject({
      progressRequiredPercentage: 75,
    })
    expect(coercePlacement({ placementTemplateId: '9' })).toMatchObject({
      placementTemplateId: 9,
    })
  })

  it('falls back for malformed defaulted numeric cells', () => {
    expect(coerceQuest({ ranking: [4], unitsToCompletion: ' ' })).toMatchObject({
      ranking: 0,
      unitsToCompletion: 0,
    })
    expect(coerceMilestone({ progressRequiredPercentage: [75] })).toMatchObject({
      progressRequiredPercentage: 100,
    })
    expect(coercePlacement({ placementTemplateId: [9] })).toMatchObject({
      placementTemplateId: 0,
    })
  })
})
