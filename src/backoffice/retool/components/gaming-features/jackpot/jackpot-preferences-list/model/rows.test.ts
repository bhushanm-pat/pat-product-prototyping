import { describe, expect, it } from 'vitest'
import { coerceJackpotPreferenceRow } from './rows'

const BASE_ROW = {
  id: 101,
  currency: 'SC',
  optional: false,
  duration: 24,
  version: 3,
  created_at: '2026-06-01T00:00:00.000Z',
  modified_at: '2026-06-02T00:00:00.000Z',
  min_contribution: '0.10',
  enabled: true,
  old_logic: false,
  count: 2,
}

describe('coerceJackpotPreferenceRow', () => {
  it('coerces positive numeric string ids', () => {
    expect(coerceJackpotPreferenceRow({ ...BASE_ROW, id: '102' })?.id).toBe(102)
  })

  it('rejects malformed ids before building edit-target rows', () => {
    expect(coerceJackpotPreferenceRow({ ...BASE_ROW, id: 0 })).toBeNull()
    expect(coerceJackpotPreferenceRow({ ...BASE_ROW, id: '' })).toBeNull()
    expect(coerceJackpotPreferenceRow({ ...BASE_ROW, id: '1.5' })).toBeNull()
    expect(coerceJackpotPreferenceRow({ ...BASE_ROW, id: [101] })).toBeNull()
  })
})
