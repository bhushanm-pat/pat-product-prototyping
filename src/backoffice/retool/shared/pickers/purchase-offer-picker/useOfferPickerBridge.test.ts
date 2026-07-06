import { describe, expect, it } from 'vitest'

import { coerceOfferOptionRow, readOfferTotalCount } from './useOfferPickerBridge'

describe('coerceOfferOptionRow', () => {
  it('unwraps stringified Retool JSONB rows and coerces picker fields', () => {
    expect(
      coerceOfferOptionRow(
        {
          offers_list_search: JSON.stringify({
            active: true,
            code: 'starter',
            isAvailable: false,
            price: '9.990',
            title: 'Starter',
            type: 'one_time',
          }),
        },
        true,
      ),
    ).toEqual({
      active: true,
      code: 'starter',
      isAvailable: false,
      price: '9.990',
      title: 'Starter',
      type: 'one_time',
    })
  })

  it('falls back to the raw row and safe defaults for malformed nested values', () => {
    expect(
      coerceOfferOptionRow(
        {
          active: true,
          code: 'fallback',
          offers_by_codes: '{bad json',
          price: 5,
          type: 'not-a-prod-type',
        },
        true,
      ),
    ).toEqual({
      active: true,
      code: 'fallback',
      isAvailable: true,
      price: '5',
      title: 'fallback',
      type: 'reward',
    })
  })

  it('coerces Retool string boolean active flags', () => {
    expect(coerceOfferOptionRow({ active: 'false', code: 'inactive', title: 'Inactive' }, true)).toMatchObject({
      active: false,
    })
    expect(coerceOfferOptionRow({ active: 'true', code: 'active', title: 'Active' }, false)).toMatchObject({
      active: true,
    })
  })

  it('reads stringified Postgres total counts from wrapped JSONB rows', () => {
    expect(
      readOfferTotalCount({
        offers_list_search: JSON.stringify({
          code: 'starter',
          totalCount: '42',
        }),
      }),
    ).toBe(42)
    expect(readOfferTotalCount({ totalCount: '-1' })).toBe(0)
  })
})
