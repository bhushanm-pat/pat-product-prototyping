import { describe, expect, it } from 'vitest'

import { coerceCardPackRow, coerceStarProbabilities } from './cardCatalogCoerce'

describe('cardCatalogCoerce', () => {
  it('uses safe star probability defaults for non-object payloads', () => {
    expect(coerceStarProbabilities(null)).toEqual({ star1: 1, star2: 0, star3: 0, star4: 0, star5: 0 })
  })

  it('coerces valid card-pack rows and rejects rows without identity', () => {
    expect(coerceCardPackRow(null)).toBeNull()
    expect(
      coerceCardPackRow({
        code: 'gold',
        displayName: 'Gold Pack',
        guaranteedMinStar: '2',
        probabilities: { star1: '0.5', star2: '0.5' },
        starPrice: null,
      }),
    ).toMatchObject({
      code: 'gold',
      displayName: 'Gold Pack',
      guaranteedMinStar: 2,
      probabilities: { star1: 0.5, star2: 0.5, star3: 0, star4: 0, star5: 0 },
      starPrice: null,
      status: 'draft',
      type: 'gold',
    })
  })
})
