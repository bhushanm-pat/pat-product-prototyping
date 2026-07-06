import { describe, expect, it } from 'vitest'

import { dedupeTags, normalizeTagText } from '@/backoffice/retool/shared/tags/tagText'

describe('tag text helpers', () => {
  it('normalizes tags with optional trimming and length caps', () => {
    expect(normalizeTagText(' Welcome Bonus! ')).toBe('-welcome-bonus-')
    expect(normalizeTagText(' Welcome Bonus! ', { trim: true })).toBe('welcome-bonus')
    expect(normalizeTagText('Featured Tag', { trim: true, maxLength: 8 })).toBe('featured')
  })

  it('deduplicates tags while preserving first occurrence order', () => {
    expect(dedupeTags(['vip', 'daily', 'vip', 'weekly'])).toEqual(['vip', 'daily', 'weekly'])
  })
})
