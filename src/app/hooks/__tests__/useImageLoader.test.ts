import { act, renderHook, waitFor } from '@testing-library/react'
import { createElement, StrictMode, type ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useImageLoader } from '@/app/hooks/useImageLoader'

class MockImage {
  static instances: MockImage[] = []

  crossOrigin = ''
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  private imageSrc = ''

  constructor() {
    MockImage.instances.push(this)
  }

  get src() {
    return this.imageSrc
  }

  set src(value: string) {
    this.imageSrc = value
  }
}

async function resolveImage(image: MockImage): Promise<void> {
  await act(async () => {
    image.onload?.()
    await Promise.resolve()
  })
}

describe('useImageLoader', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    MockImage.instances = []
  })

  it('reloads when source config changes and ignores stale image completions', async () => {
    vi.stubGlobal('Image', MockImage)
    const { result, rerender } = renderHook(({ src }) => useImageLoader({ icon: { src } }), {
      initialProps: { src: '/first.png' },
    })

    expect(MockImage.instances[0]?.src).toBe('/first.png')

    rerender({ src: '/second.png' })

    expect(MockImage.instances[1]?.src).toBe('/second.png')

    const firstImage = MockImage.instances[0]
    const secondImage = MockImage.instances[1]
    if (!firstImage || !secondImage) throw new Error('Expected test images to be created')

    await resolveImage(firstImage)
    expect(result.current.loaded).toBe(false)

    await resolveImage(secondImage)

    await waitFor(() => {
      expect(result.current.loaded).toBe(true)
    })
    expect(result.current.configMap.icon?.src).toBe('/second.png')
    expect(result.current.configMap.icon?.image).toBe(secondImage)
  })

  it('completes under StrictMode double-invoked effects (regression: wheel stuck on Loading)', async () => {
    class InstantImage {
      crossOrigin = ''
      onload: (() => void) | null = null
      onerror: (() => void) | null = null

      set src(_value: string) {
        queueMicrotask(() => this.onload?.())
      }
    }
    vi.stubGlobal('Image', InstantImage)

    const { result } = renderHook(() => useImageLoader({ coin: { src: '/coin.webp' }, star: { src: '/star.webp' } }), {
      wrapper: ({ children }: { children: ReactNode }) => createElement(StrictMode, null, children),
    })

    await waitFor(() => {
      expect(result.current.loaded).toBe(true)
    })
    expect(Object.keys(result.current.configMap)).toEqual(['coin', 'star'])
  })
})
