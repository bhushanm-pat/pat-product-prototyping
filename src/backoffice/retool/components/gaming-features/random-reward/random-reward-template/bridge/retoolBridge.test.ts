import { describe, expect, it } from 'vitest'

import { coerceExistingTemplates } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/bridge/retoolBridge'

describe('coerceExistingTemplates', () => {
  it('keeps named templates and normalizes empty codes', () => {
    expect(
      coerceExistingTemplates([
        { code: 'daily-wheel', name: 'Daily Wheel' },
        { code: '', name: 'Unnamed Code' },
        { code: 'ignored' },
        { code: 'blank-name', name: '' },
        null,
        ['ignored'],
      ]),
    ).toEqual([
      { code: 'daily-wheel', name: 'Daily Wheel' },
      { code: null, name: 'Unnamed Code' },
    ])
  })
})
