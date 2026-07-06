import { describe, expect, it } from 'vitest'
import {
  DISTRIBUTION_TYPE_OPTIONS,
  MUST_DROP_UNIT_OPTIONS,
  parseNullableNumberInput,
  parseRequiredNumberInput,
  TIER_TYPE_OPTIONS,
} from './JackpotTierEditor.model'

describe('JackpotTierEditor model', () => {
  it('projects select options in prod display order', () => {
    expect(TIER_TYPE_OPTIONS.map((option) => option.value)).toEqual([
      'mini',
      'minor',
      'major',
      'grand',
      'gold_mine',
      'my_stash',
      'default',
    ])
    expect(DISTRIBUTION_TYPE_OPTIONS).toEqual([
      { value: 'default', label: 'DEFAULT' },
      { value: 'community', label: 'COMMUNITY' },
    ])
    expect(MUST_DROP_UNIT_OPTIONS).toEqual([
      { value: 'Minutes', label: 'Minutes' },
      { value: 'Hours', label: 'Hours' },
      { value: 'Days', label: 'Days' },
    ])
  })

  it('parses number inputs using the editor nullability contract', () => {
    expect(parseNullableNumberInput('')).toBeNull()
    expect(parseNullableNumberInput('12')).toBe(12)
    expect(parseRequiredNumberInput('')).toBe(0)
    expect(parseRequiredNumberInput('5')).toBe(5)
  })
})
