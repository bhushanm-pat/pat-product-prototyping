import { describe, expect, it, vi } from 'vitest'

import { resolvePackImage } from '@/app/components/card-pack/cardPackAssets'

describe('resolvePackImage', () => {
  it('returns configured pack art without using rng', () => {
    const rng = vi.fn(() => 0)

    expect(resolvePackImage('gold', rng)).not.toBe(resolvePackImage('basic'))
    expect(rng).not.toHaveBeenCalled()
  })

  it('uses injected rng for omitted pack types', () => {
    expect(resolvePackImage(undefined, () => 0)).toBe(resolvePackImage('basic'))
    expect(resolvePackImage(undefined, () => 0.99)).toBe(resolvePackImage('royal_purple'))
  })
})
