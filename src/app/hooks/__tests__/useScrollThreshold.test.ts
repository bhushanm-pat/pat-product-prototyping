import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useScrollThreshold } from '@/app/hooks/useScrollThreshold'

describe('useScrollThreshold', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('updates only when container scroll crosses the threshold', () => {
    const container = document.createElement('div')
    let renderCount = 0

    const { result } = renderHook(() => {
      renderCount += 1
      return useScrollThreshold(container)
    })

    expect(result.current).toBe(false)
    expect(renderCount).toBe(1)

    act(() => {
      container.scrollTop = 10
      container.dispatchEvent(new Event('scroll'))
    })

    expect(result.current).toBe(false)
    expect(renderCount).toBe(1)

    act(() => {
      container.scrollTop = 21
      container.dispatchEvent(new Event('scroll'))
    })

    expect(result.current).toBe(true)
    expect(renderCount).toBe(2)

    act(() => {
      container.scrollTop = 40
      container.dispatchEvent(new Event('scroll'))
    })

    expect(result.current).toBe(true)
    expect(renderCount).toBe(2)

    act(() => {
      container.scrollTop = 20
      container.dispatchEvent(new Event('scroll'))
    })

    expect(result.current).toBe(false)
    expect(renderCount).toBe(3)
  })

  it('falls back to window scroll when no container exists', () => {
    const scrollY = vi.spyOn(window, 'scrollY', 'get')
    const { result } = renderHook(() => useScrollThreshold(null))

    act(() => {
      scrollY.mockReturnValue(21)
      window.dispatchEvent(new Event('scroll'))
    })

    expect(result.current).toBe(true)
  })
})
