import { useCallback, useMemo, useState } from 'react'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'

export const DEFAULT_TEMPORARY_VALUE_DURATION_MS = 3000

export interface UseTemporaryValueOptions<TValue> {
  durationMs?: number
  resetValue?: TValue
}

export interface UseTemporaryValueResult<TValue> {
  value: TValue
  setTemporaryValue: (nextValue: TValue) => void
  reset: () => void
}

/**
 * Stores a temporary value and resets it after a timeout.
 */
export function useTemporaryValue<TValue>(
  initialValue: TValue,
  options: UseTemporaryValueOptions<TValue> = {},
): UseTemporaryValueResult<TValue> {
  const { durationMs = DEFAULT_TEMPORARY_VALUE_DURATION_MS, resetValue = initialValue } = options
  const [value, setValue] = useState(initialValue)
  const { clearTimeouts: clearTimer, scheduleTimeout } = useTimeoutRegistry()

  const reset = useCallback(() => {
    clearTimer()
    setValue(resetValue)
  }, [clearTimer, resetValue])

  const setTemporaryValue = useCallback(
    (nextValue: TValue) => {
      clearTimer()
      setValue(nextValue)
      scheduleTimeout(() => {
        setValue(resetValue)
      }, durationMs)
    },
    [clearTimer, durationMs, resetValue, scheduleTimeout],
  )

  return useMemo(() => ({ value, setTemporaryValue, reset }), [value, setTemporaryValue, reset])
}
