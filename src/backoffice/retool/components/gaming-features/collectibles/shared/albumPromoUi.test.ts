import { describe, expect, it } from 'vitest'

import { coerceAlbumPromoConfig } from './albumPromoUi'

describe('albumPromoUi', () => {
  it('coerces valid promo payloads and rejects missing identity', () => {
    expect(coerceAlbumPromoConfig(null)).toBeNull()
    expect(
      coerceAlbumPromoConfig({
        albumCode: 'frontier-trail-s4',
        code: 'boom-jun-w2',
        draft: false,
        endsAt: '2026-06-14T23:59:00Z',
        name: 'Pack Boom',
        owner: 'liveops',
        param: '2',
        startsAt: '2026-06-08T00:00:00Z',
        type: 'pack-boom',
      }),
    ).toEqual({
      albumCode: 'frontier-trail-s4',
      code: 'boom-jun-w2',
      draft: false,
      endsAt: '2026-06-14T23:59:00Z',
      modified_at: '',
      name: 'Pack Boom',
      owner: 'liveops',
      param: 2,
      setCode: undefined,
      startsAt: '2026-06-08T00:00:00Z',
      type: 'pack-boom',
    })
  })
})
