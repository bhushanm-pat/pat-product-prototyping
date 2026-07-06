import '@testing-library/jest-dom'
import { expect } from 'vitest'
import type { Mock } from 'vitest'

/**
 * Type-safe array element access for tests.
 * Narrows `T | undefined` to `T`, throwing if the index is out of bounds.
 */
export function nth<T>(arr: readonly T[], i: number): T {
  const val = arr[i]
  if (val === undefined) {
    throw new Error('Expected element at index ' + String(i) + ', got undefined (length: ' + String(arr.length) + ')')
  }
  return val
}

/**
 * Custom matcher: toHaveOpenedSecureTab
 *
 * Asserts that a `vi.spyOn(window, 'open')` mock was called with the expected URL
 * in a hardened new tab (target=_blank, rel=noopener,noreferrer).
 *
 * Usage:
 *   const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
 *   fireEvent.click(button)
 *   expect(openSpy).toHaveOpenedSecureTab('https://example.com/page')
 */
expect.extend({
  toHaveOpenedSecureTab(received: Mock, expectedUrl: string) {
    const calls = received.mock.calls
    const matchingCall = calls.find(
      (call: unknown[]) => call[0] === expectedUrl && call[1] === '_blank' && call[2] === 'noopener,noreferrer',
    )

    if (matchingCall !== undefined) {
      return {
        message: () =>
          `expected window.open NOT to have been called with "${expectedUrl}" in a secure new tab, but it was`,
        pass: true,
      }
    }

    // Build a helpful failure message
    if (calls.length === 0) {
      return {
        message: () =>
          `expected window.open to have been called with "${expectedUrl}" in a secure new tab, but it was never called`,
        pass: false,
      }
    }

    const lastCall = calls[calls.length - 1] as unknown[] | undefined
    if (lastCall === undefined) {
      return {
        message: () =>
          `expected window.open to have been called with "${expectedUrl}" in a secure new tab, but no calls recorded`,
        pass: false,
      }
    }
    const issues: string[] = []
    if (lastCall[0] !== expectedUrl) issues.push(`URL was "${String(lastCall[0])}"`)
    if (lastCall[1] !== '_blank') issues.push(`target was "${String(lastCall[1])}" (expected "_blank")`)
    if (lastCall[2] !== 'noopener,noreferrer')
      issues.push(`rel was "${String(lastCall[2])}" (expected "noopener,noreferrer")`)

    return {
      message: () =>
        `expected window.open to have been called with "${expectedUrl}" in a secure new tab, but ${issues.join(', ')}`,
      pass: false,
    }
  },
})

function createStorageMock(): Storage {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => (Object.prototype.hasOwnProperty.call(store, key) ? (store[key] ?? null) : null),
    setItem: (key: string, value: string) => {
      store[key] = value
    },
    removeItem: (key: string) => {
      store = Object.fromEntries(Object.entries(store).filter(([storedKey]) => storedKey !== key))
    },
    clear: () => {
      store = {}
    },
    key: (index: number) => Object.keys(store)[index] ?? null,
    get length() {
      return Object.keys(store).length
    },
  }
}

const storageMock = createStorageMock()

if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'localStorage', {
    value: storageMock,
    configurable: true,
  })
}

Object.defineProperty(globalThis, 'localStorage', {
  value: storageMock,
  configurable: true,
})
