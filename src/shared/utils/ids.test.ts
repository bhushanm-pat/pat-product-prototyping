import { describe, expect, it } from 'vitest'

import { createTimestampId } from '@/shared/utils/ids'

describe('createTimestampId', () => {
  it('uses injected clock and rng for stable IDs', () => {
    expect(createTimestampId('demo', { now: () => 1234, rng: () => 0, suffixLength: 4 })).toBe('demo-1234-0000')
  })

  it('uses fixed-width base-36 suffixes', () => {
    const id = createTimestampId('demo', { now: () => 1234, rng: () => 0.5, suffixLength: 6 })

    expect(id).toMatch(/^demo-1234-[a-z0-9]{6}$/)
  })
})
