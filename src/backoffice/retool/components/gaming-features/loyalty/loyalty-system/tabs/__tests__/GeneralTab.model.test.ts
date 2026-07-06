import { describe, expect, it } from 'vitest'
import {
  buildLevelTypeOptions,
  dedupeLoyaltyTags,
  emptyToNull,
  normalizeLoyaltyTag,
  parseXpVariantId,
} from '../GeneralTab.model'

describe('Loyalty GeneralTab model', () => {
  it('gates time-boxed level type options', () => {
    expect(buildLevelTypeOptions(false)).toEqual([
      { value: 'named', label: 'Named' },
      { value: 'numbered', label: 'Numbered' },
    ])
    expect(buildLevelTypeOptions(true)).toEqual([
      { value: 'named', label: 'Named' },
      { value: 'numbered', label: 'Numbered' },
      { value: 'time_boxed', label: 'Timeboxed' },
    ])
  })

  it('parses XP variant picker values into positive integer ids', () => {
    expect(parseXpVariantId('42')).toBe(42)
    expect(parseXpVariantId(null)).toBe(0)
    expect(parseXpVariantId('')).toBe(0)
    expect(parseXpVariantId('2.5')).toBe(0)
    expect(parseXpVariantId('-1')).toBe(0)
  })

  it('keeps optional field coercion explicit', () => {
    expect(emptyToNull('')).toBeNull()
    expect(emptyToNull('Silver club')).toBe('Silver club')
  })

  it('normalizes and deduplicates loyalty tags without reordering', () => {
    const normalized = ['VIP Club', 'daily bonus', 'VIP Club', 'gross! tag'].map(normalizeLoyaltyTag)

    expect(normalized).toEqual(['vip-club', 'daily-bonus', 'vip-club', 'gross-tag'])
    expect(dedupeLoyaltyTags(normalized)).toEqual(['vip-club', 'daily-bonus', 'gross-tag'])
  })
})
