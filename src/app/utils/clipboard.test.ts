import { describe, expect, it, vi } from 'vitest'
import { writeClipboardText, type ClipboardWriter } from '@/app/utils/clipboard'

describe('writeClipboardText', () => {
  it('returns true when clipboard write succeeds', async () => {
    const clipboard: ClipboardWriter = {
      writeText: vi.fn().mockResolvedValue(undefined),
    }

    await expect(writeClipboardText('hello', clipboard)).resolves.toBe(true)
    expect(clipboard.writeText).toHaveBeenCalledWith('hello')
  })

  it('returns false when clipboard write fails', async () => {
    const clipboard: ClipboardWriter = {
      writeText: vi.fn().mockRejectedValue(new Error('denied')),
    }

    await expect(writeClipboardText('hello', clipboard)).resolves.toBe(false)
  })

  it('returns false when no clipboard is available', async () => {
    const originalClipboard = navigator.clipboard
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    })

    try {
      await expect(writeClipboardText('hello')).resolves.toBe(false)
    } finally {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: originalClipboard,
      })
    }
  })
})
