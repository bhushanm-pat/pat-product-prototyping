import { useMemo } from 'react'
import { EditIcon } from './icons'
import type { RowAction } from './types'

/**
 * Build a one-element `rowActions` array for the canonical Edit pencil
 * shown in the rightmost cell of every editable list table. Replaces the
 * verbatim 9-line `useMemo<readonly RowAction<XRow>[]>(() => [{ key:
 * 'edit', icon: <EditIcon />, ariaLabel: 'Edit', onClick: ... }], [...])`
 * that 13 list pages declared independently.
 *
 * `ariaLabel` defaults to `'Edit'`; pass `'Details'` for read-mostly
 * editors where the icon opens a detail view rather than a form (chain
 * offer template, random-reward template).
 */
export function useEditRowActions<TRow>(
  onEdit: (row: TRow) => void,
  ariaLabel: string = 'Edit',
): readonly RowAction<TRow>[] {
  return useMemo(
    () => [
      {
        key: 'edit',
        icon: <EditIcon />,
        ariaLabel,
        onClick: onEdit,
      },
    ],
    [onEdit, ariaLabel],
  )
}
