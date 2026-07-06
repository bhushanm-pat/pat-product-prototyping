import { useCallback, useMemo } from 'react'
import { useTemporaryValue } from '@/shared/hooks/useTemporaryValue'

const DEFAULT_TEMPORARY_FLAG_DURATION_MS = 3000

export interface UseTemporaryFlagOptions {
  durationMs?: number
  initialValue?: boolean
}

export interface UseTemporaryFlagResult {
  isActive: boolean
  activate: () => void
  deactivate: () => void
}

/**
 * Manages a boolean flag that automatically resets after a timeout.
 */
export function useTemporaryFlag(options: UseTemporaryFlagOptions = {}): UseTemporaryFlagResult {
  const { durationMs = DEFAULT_TEMPORARY_FLAG_DURATION_MS, initialValue = false } = options
  const {
    value: isActive,
    setTemporaryValue,
    reset,
  } = useTemporaryValue(initialValue, {
    durationMs,
    resetValue: false,
  })

  const activate = useCallback(() => {
    setTemporaryValue(true)
  }, [setTemporaryValue])

  return useMemo(() => ({ isActive, activate, deactivate: reset }), [isActive, activate, reset])
}
