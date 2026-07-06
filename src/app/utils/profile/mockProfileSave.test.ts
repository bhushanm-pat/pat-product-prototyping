import { afterEach, describe, expect, it, vi } from 'vitest'
import { MOCK_PROFILE_SAVE_DELAY_MS, waitForMockProfileSave } from '@/app/utils/profile/mockProfileSave'

describe('waitForMockProfileSave', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('resolves after the default mocked profile save delay', async () => {
    vi.useFakeTimers()
    const onResolved = vi.fn()

    void waitForMockProfileSave().then(onResolved)

    await vi.advanceTimersByTimeAsync(MOCK_PROFILE_SAVE_DELAY_MS - 1)
    expect(onResolved).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    expect(onResolved).toHaveBeenCalledOnce()
  })
})
