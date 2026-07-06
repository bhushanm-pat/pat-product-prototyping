import { describe, expect, it } from 'vitest'

import { getStreamDuration } from './livestream'

const NOW = Date.UTC(2026, 5, 7, 12)

describe('getStreamDuration', () => {
  it('formats sub-hour stream duration', () => {
    const startedAt = NOW - (12 * 60 + 34) * 1000

    expect(getStreamDuration(startedAt, NOW)).toBe('12:34')
  })

  it('formats multi-hour stream duration', () => {
    const startedAt = NOW - (2 * 60 * 60 + 3 * 60 + 4) * 1000

    expect(getStreamDuration(startedAt, NOW)).toBe('2:03:04')
  })

  it('clamps future stream start times to zero duration', () => {
    expect(getStreamDuration(NOW + 10_000, NOW)).toBe('0:00')
  })
})
