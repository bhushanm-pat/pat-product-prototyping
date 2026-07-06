import { useEffect, useRef } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'

/**
 * Triggers the Retool `load` event once an account panel knows which account
 * to read. Each account page widget wires its
 * `load` event handler to `query.trigger()` calls for the manual queries it
 * needs; this hook fires that event once `accountEditTarget.value` is set.
 *
 * The accompanying `panelAccountId` Retool state is hidden and read-only —
 * it exists only to gate the mount-trigger via `useEffect` deps so the
 * queries do not race the `accountEditTarget` write. The loaded id is tracked
 * per mounted panel, so same-account navigation between pages still triggers
 * the destination panel's load event.
 */
export function useAccountPanelLoad(): number {
  const [accountId] = Retool.useStateNumber({
    name: 'panelAccountId',
    label: 'Account ID (panel load gate)',
    inspector: 'hidden',
    description: '{{ Number(url.searchParams.accountId || url.hashParams.accountId || accountEditTarget.value) || 0 }}',
    initialValue: 0,
  })
  const onLoad = Retool.useEventCallback({ name: 'load' })
  const onLoadRef = useRef(onLoad)
  const lastLoadedAccountId = useRef(0)
  const { clearTimeouts: clearLoadTimer, scheduleTimeout: scheduleLoadTimer } = useTimeoutRegistry()
  onLoadRef.current = onLoad

  useEffect(() => {
    clearLoadTimer()
    if (accountId <= 0) {
      lastLoadedAccountId.current = 0
      return
    }
    if (lastLoadedAccountId.current === accountId) return
    lastLoadedAccountId.current = accountId
    scheduleLoadTimer(() => {
      onLoadRef.current()
    }, 0)
    return clearLoadTimer
  }, [accountId, clearLoadTimer, scheduleLoadTimer])

  return accountId
}

/** Resets the account panel load gate between unit tests. */
export function resetAccountPanelLoadGateForTest(): void {
  return undefined
}
