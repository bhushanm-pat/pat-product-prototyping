import { useCallback, useEffect, useRef, useState } from 'react'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'

/** Public interface returned by useDebouncedText - the textarea's controller. */
export interface DebouncedTextController {
  text: string
  /** Snapshot of text refreshed only on load, paste, and Clear. */
  schemaSource: string
  setText: (next: string) => void
  flush: (next: string) => void
  markPastePending: () => void
  setSchemaSource: (next: string) => void
}

/**
 * Holds local textarea state and commits to the parent on a trailing debounce.
 *
 * `schemaSource` intentionally updates only on load, paste, and Clear so the
 * schema panel avoids expensive per-keystroke parsing.
 */
export function useDebouncedText(
  value: string,
  onChange: (next: string) => void,
  debounceMs: number,
): DebouncedTextController {
  const [text, setTextState] = useState(value)
  const [schemaSource, setSchemaSourceState] = useState(value)
  const [lastSynced, setLastSynced] = useState(value)
  const lastCommittedRef = useRef(value)
  const pastePendingRef = useRef(false)
  const { clearTimeouts: clearPending, scheduleTimeout: scheduleDebounce } = useTimeoutRegistry()

  useEffect(() => clearPending, [clearPending])

  if (value !== lastSynced) {
    setLastSynced(value)
    if (value !== lastCommittedRef.current) {
      clearPending()
      lastCommittedRef.current = value
      setTextState(value)
      setSchemaSourceState(value)
    }
  }

  const commit = useCallback(
    (next: string) => {
      lastCommittedRef.current = next
      onChange(next)
    },
    [onChange],
  )

  const setText = useCallback(
    (next: string) => {
      setTextState(next)
      if (pastePendingRef.current) {
        pastePendingRef.current = false
        setSchemaSourceState(next)
      }
      clearPending()
      if (debounceMs <= 0) {
        commit(next)
        return
      }
      scheduleDebounce(() => {
        commit(next)
      }, debounceMs)
    },
    [commit, clearPending, debounceMs, scheduleDebounce],
  )

  const flush = useCallback(
    (next: string) => {
      setTextState(next)
      clearPending()
      commit(next)
    },
    [commit, clearPending],
  )

  const markPastePending = useCallback(() => {
    pastePendingRef.current = true
  }, [])

  const setSchemaSource = useCallback((next: string) => {
    setSchemaSourceState(next)
  }, [])

  return {
    text,
    schemaSource,
    setText,
    flush,
    markPastePending,
    setSchemaSource,
  }
}
