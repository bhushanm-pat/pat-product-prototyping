import { describe, expect, it } from 'vitest'

import { coerceGamificationConfigRow } from '@/backoffice/retool/components/gaming-features/gamification/shared/gamificationConfigCoerce'

describe('coerceGamificationConfigRow', () => {
  it('rejects implausible rows and defaults invalid enum fields', () => {
    expect(coerceGamificationConfigRow(null)).toBeNull()
    expect(coerceGamificationConfigRow({ code: 'daily-streak' })).toBeNull()

    expect(
      coerceGamificationConfigRow({
        code: 'daily-streak',
        name: 'Daily Streak',
        id: '42',
        status: 'invalid',
        system: 'Unknown',
        target: '7',
        rewardType: 'avatar_frame',
        ruleKey: 'lucky_drop_best_multiplier',
      }),
    ).toMatchObject({
      id: '42',
      code: 'daily-streak',
      name: 'Daily Streak',
      system: 'Achievements',
      status: 'draft',
      target: 7,
      rewardType: 'avatar_frame',
      ruleKey: 'lucky_drop_best_multiplier',
    })
  })

  it('drops malformed optional targets', () => {
    expect(coerceGamificationConfigRow({ code: 'blank', name: 'Blank', target: ' ' })).toMatchObject({
      target: undefined,
    })
    expect(coerceGamificationConfigRow({ code: 'array', name: 'Array', target: [7] })).toMatchObject({
      target: undefined,
    })
  })
})
