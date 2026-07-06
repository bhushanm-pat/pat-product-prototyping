/**
 * Public API of the list-page chrome library. Pair this with a Retool list
 * query and a feature-specific filter/column shape to build a search +
 * sort + pagination + row-actions list view that mirrors prod parity.
 *
 * Consumed by every `src/components/<feature>/<Name>List/` editor.
 */
export { ListShell } from './ListShell/ListShell'
export type { ListShellPrimaryAction, ListShellProps } from './ListShell/ListShell'

export { ListChrome } from './ListChrome/ListChrome'
export type { ListBridgeContract, ListChromeProps } from './ListChrome/ListChrome'

export { ListSearchBar } from './ListSearchBar/ListSearchBar'
export type { ListSearchBarProps } from './ListSearchBar/ListSearchBar'

export { ListFilterRow } from './ListFilterRow/ListFilterRow'
export type { ListFilterRowProps } from './ListFilterRow/ListFilterRow'

export { ListTagLogicFilters } from './ListTagLogicFilters/ListTagLogicFilters'
export type { ListTagLogicFilterFields, ListTagLogicFiltersProps } from './ListTagLogicFilters/ListTagLogicFilters'

export { ListResultsTable } from './ListResultsTable/ListResultsTable'
export type { ListResultsTableProps } from './ListResultsTable/ListResultsTable'

export { useListQuery } from './useListQuery'
export type { ListQueryAction, UseListQueryOptions, UseListQueryResult } from './useListQuery'

export { dateColumn, dateTimeColumn } from './columns'
export type { DateColumnOptions } from './columns'

export { formatListSubtitle } from './formatListSubtitle'

export {
  asBoolean,
  asNullableNumber,
  asNullableString,
  asNullableStringArray,
  asNullableStringOrNumber,
  asNumber,
  asNumberArray,
  asPriceString,
  asString,
  asStringArray,
  asStringOrNumber,
  coerceRowList,
  emptyStringToNull,
} from './coerce'
export { useCoercedRowList } from './useCoercedRowList'

export { CopyIcon, EditIcon, TrashIcon, ViewDetailsIcon } from './icons'

export { useEditRowActions } from './rowActions'

export { BoolBadge } from './BoolBadge/BoolBadge'
export type { BoolBadgeProps, BoolBadgeYesTone } from './BoolBadge/BoolBadge'

export type { ListColumn, PageState, RowCopyAction, RowAction, SortDir, SortState } from './types'
