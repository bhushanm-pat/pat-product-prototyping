import { CopyIcon } from '@/backoffice/retool/shared/list/icons'
import type { RowAction, RowCopyAction } from '@/backoffice/retool/shared/list/types'

/** Stringify a row field value for clipboard payload output. */
function stringifyCopyValue(value: unknown): string {
  if (value === null || value === undefined) return ''
  return String(value)
}

/** Build the concrete copy row action consumed by the table action cell. */
function buildCopyRowAction<TRow>(copyAction: RowCopyAction<TRow>): RowAction<TRow> {
  return {
    key: copyAction.key ?? 'copy',
    icon: <CopyIcon />,
    ariaLabel: copyAction.ariaLabel,
    onClick: (row) => {
      const value = stringifyCopyValue(row[copyAction.field])
      copyAction.onCopy(value, row)
    },
  }
}

/** Append a declarative copy action to any caller-provided row actions. */
export function mergeRowActions<TRow>(
  rowActions: readonly RowAction<TRow>[] | undefined,
  copyAction: RowCopyAction<TRow> | undefined,
): readonly RowAction<TRow>[] | undefined {
  if (copyAction === undefined) return rowActions
  const copyRowAction = buildCopyRowAction(copyAction)
  return rowActions === undefined ? [copyRowAction] : [...rowActions, copyRowAction]
}
