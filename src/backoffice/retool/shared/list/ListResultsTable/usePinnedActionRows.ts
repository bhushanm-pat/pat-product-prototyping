import { type MouseEvent, useCallback, useMemo, useState } from 'react'

/** Pinned action-row handlers used by sticky list actions. */
interface PinnedActionRows {
  pinnedActionRowKey: string | null
  clearPinnedActions: () => void
  togglePinnedActionRow: (nextRowKey: string) => void
  handleWrapperClick: (event: MouseEvent<HTMLDivElement>) => void
  handlePageChange: (nextPage: number) => void
}

/** Tracks which row-action overlay is pinned for the current visible row set. */
interface PinnedActionRowsState {
  rowKey: string | null
  visibleRowsToken: symbol
}

/** Manage row-action pinning for touch and keyboard users. */
export function usePinnedActionRows(onPageChange: (next: number) => void, visibleRowsKey: string): PinnedActionRows {
  const visibleRowsToken = useMemo(() => Symbol(visibleRowsKey), [visibleRowsKey])
  const [state, setState] = useState<PinnedActionRowsState>({
    rowKey: null,
    visibleRowsToken,
  })
  const pinnedActionRowKey = state.visibleRowsToken === visibleRowsToken ? state.rowKey : null
  const clearPinnedActions = useCallback((): void => {
    setState({ rowKey: null, visibleRowsToken })
  }, [visibleRowsToken])
  const togglePinnedActionRow = useCallback(
    (nextRowKey: string): void => {
      setState((current) => {
        const currentRowKey = current.visibleRowsToken === visibleRowsToken ? current.rowKey : null
        return {
          rowKey: currentRowKey === nextRowKey ? null : nextRowKey,
          visibleRowsToken,
        }
      })
    },
    [visibleRowsToken],
  )
  const handleWrapperClick = useCallback(
    (event: MouseEvent<HTMLDivElement>): void => {
      if (pinnedActionRowKey === null) return
      const target = event.target
      if (target instanceof Element && target.closest('tr[data-row-key]') !== null) {
        return
      }
      clearPinnedActions()
    },
    [clearPinnedActions, pinnedActionRowKey],
  )
  const handlePageChange = useCallback(
    (nextPage: number): void => {
      clearPinnedActions()
      onPageChange(nextPage)
    },
    [clearPinnedActions, onPageChange],
  )

  return {
    pinnedActionRowKey,
    clearPinnedActions,
    togglePinnedActionRow,
    handleWrapperClick,
    handlePageChange,
  }
}
