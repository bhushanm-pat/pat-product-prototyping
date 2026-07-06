import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useDebouncedText } from './JsonEditorField.textState'

describe('useDebouncedText', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('commits only the latest text after the trailing debounce', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() => useDebouncedText('initial', onChange, 300))

    act(() => {
      result.current.setText('draft one')
    })

    expect(result.current.text).toBe('draft one')
    expect(onChange).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(200)
      result.current.setText('draft two')
      vi.advanceTimersByTime(299)
    })

    expect(onChange).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('draft two')
  })

  it('cancels a stale pending commit when the parent value changes', () => {
    const onChange = vi.fn()
    const { result, rerender } = renderHook(({ value }: { value: string }) => useDebouncedText(value, onChange, 300), {
      initialProps: { value: 'loaded one' },
    })

    act(() => {
      result.current.setText('local draft')
    })

    rerender({ value: 'loaded two' })

    expect(result.current.text).toBe('loaded two')
    expect(result.current.schemaSource).toBe('loaded two')

    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(onChange).not.toHaveBeenCalled()
  })

  it('updates schema source only for paste and explicit schema-source changes', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() => useDebouncedText('{"loaded":true}', onChange, 0))

    act(() => {
      result.current.setText('{"typed":true}')
    })

    expect(result.current.schemaSource).toBe('{"loaded":true}')

    act(() => {
      result.current.markPastePending()
      result.current.setText('{"pasted":true}')
    })

    expect(result.current.schemaSource).toBe('{"pasted":true}')

    act(() => {
      result.current.setSchemaSource('')
    })

    expect(result.current.schemaSource).toBe('')
  })
})
