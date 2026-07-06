import { describe, expect, it } from 'vitest'

import { coerceRestrictions, coerceRows } from './helpers'

describe('account feature helpers', () => {
  it('coerces Retool columnar query results into feature rows', () => {
    expect(
      coerceRows({
        code: ['reward-weekend', 'reward-daily'],
        id: [10, 11],
        ignored: 'not-a-column',
      }),
    ).toEqual([
      { code: 'reward-weekend', id: 10 },
      { code: 'reward-daily', id: 11 },
    ])
  })

  it('coerces restriction strings from direct and row-shaped inputs', () => {
    expect(
      coerceRestrictions(['bonus-blocked', { restrictions: ['segment-locked', 7], type: 'vip-only' }, ['ignored']]),
    ).toEqual(['bonus-blocked', 'segment-locked', 'vip-only'])
  })
})
