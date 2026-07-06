import { useCallback, useMemo } from 'react'
import { fireRetoolEventAfterStateSync } from './eventSync'

/** Options for list-row edit and add Retool event glue. */
export interface ListEditTargetActionsOptions<TRow> {
  setSelectedKey: (next: string) => void
  fireEditTarget: () => void
  fireAddEvent: () => void
  getRowKey: (row: TRow) => string
}

/** Actions exposed by list Retool bridges for edit-target handoff. */
export interface ListEditTargetActions<TRow> {
  prepareEditTarget: (row: TRow) => void
  openEditTarget: (row: TRow) => void
  fireAdd: () => void
}

/**
 * Builds shared list edit/add actions while keeping literal Retool hook
 * declarations in each bridge file for the manifest scanner.
 */
export function useListEditTargetActions<TRow>(
  options: ListEditTargetActionsOptions<TRow>,
): ListEditTargetActions<TRow> {
  const { setSelectedKey, fireEditTarget, fireAddEvent, getRowKey } = options
  const prepareEditTarget = useCallback(
    (row: TRow): void => {
      setSelectedKey(getRowKey(row))
    },
    [getRowKey, setSelectedKey],
  )
  const openEditTarget = useCallback(
    (row: TRow): void => {
      prepareEditTarget(row)
      fireRetoolEventAfterStateSync(fireEditTarget)
    },
    [fireEditTarget, prepareEditTarget],
  )
  const fireAdd = useCallback((): void => {
    setSelectedKey('')
    fireRetoolEventAfterStateSync(fireAddEvent)
  }, [fireAddEvent, setSelectedKey])
  return useMemo(() => ({ prepareEditTarget, openEditTarget, fireAdd }), [fireAdd, openEditTarget, prepareEditTarget])
}
