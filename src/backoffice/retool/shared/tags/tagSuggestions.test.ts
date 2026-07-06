import { describe, expect, it } from 'vitest'

import { coerceTagSuggestions } from '@/backoffice/retool/shared/tags/tagSuggestions'

describe('coerceTagSuggestions', () => {
  it('deduplicates and sorts non-empty dictionary names', () => {
    expect(
      coerceTagSuggestions([
        { name: 'vip' },
        { name: '' },
        { name: 'seasonal' },
        { name: 'vip' },
        ['ignored'],
        null,
        { code: 'missing-name' },
      ]),
    ).toEqual(['seasonal', 'vip'])
  })
})
