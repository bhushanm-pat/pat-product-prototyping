import { describe, expect, it, vi } from 'vitest'

import { shareOrFallback } from '@/app/utils/share'

const SHARE_DATA: ShareData = {
  title: 'Referral',
  text: 'Join with my code',
  url: 'https://example.test/ref',
}

describe('shareOrFallback', () => {
  it('uses fallback when Web Share is unavailable', () => {
    const fallback = vi.fn()

    shareOrFallback(SHARE_DATA, fallback, {} as Navigator)

    expect(fallback).toHaveBeenCalledTimes(1)
  })

  it('uses fallback when Web Share rejects for a non-cancel error', async () => {
    const fallback = vi.fn()
    const share = vi.fn<Navigator['share']>().mockRejectedValue(new Error('Permission denied'))

    shareOrFallback(SHARE_DATA, fallback, { share } as Navigator)
    await Promise.resolve()

    expect(fallback).toHaveBeenCalledTimes(1)
  })

  it('ignores user-cancelled Web Share errors', async () => {
    const fallback = vi.fn()
    const share = vi.fn<Navigator['share']>().mockRejectedValue(new DOMException('Cancelled', 'AbortError'))

    shareOrFallback(SHARE_DATA, fallback, { share } as Navigator)
    await Promise.resolve()

    expect(fallback).not.toHaveBeenCalled()
  })
})
