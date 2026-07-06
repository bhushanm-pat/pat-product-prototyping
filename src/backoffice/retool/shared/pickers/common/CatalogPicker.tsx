import { type ReactElement } from 'react'
import { ArrayPickerShell, type ArrayPickerSingleMode } from './ArrayPickerShell'
import type { BasePickerParams, ColumnDef, PickerBridge } from './types'

/** Static domain config for one catalog picker. */
export interface CatalogPickerConfig<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
> {
  initialParams: (filter: TFilter) => TParams
  title: string
  columns: readonly ColumnDef<TOption, TCol>[]
  getPrimaryLabel: (option: TOption) => string
  getMetaLine: (option: TOption) => string
  getSummaryLabel: (option: TOption) => string
  nounSingular: string
  nounPlural: string
  searchPlaceholder: string
  renderEmptyHint: (query: string) => string
  renderEmptyTitle: (query: string) => string
  availableAriaLabel: string
  selectedAriaLabel: string
  selectedEmptyLabel?: (max: number | undefined) => string
  singlePlaceholder?: string
  singleMode?: ArrayPickerSingleMode
  showCapacityCopy?: boolean
}

/** Dynamic props for a configured catalog picker instance. */
export interface CatalogPickerProps<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
> {
  config: CatalogPickerConfig<TOption, TCol, TParams, TFilter>
  filter: TFilter
  bridge: PickerBridge<TOption, TFilter, TParams>
  max: number
  value: readonly string[]
  onChange: (next: string[]) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  'data-testid': string
}

/**
 * Configured catalog picker. Domain modules provide a typed config object;
 * callers provide only dynamic value/filter/bridge state.
 */
export function CatalogPicker<
  TOption extends { code: string; isAvailable: boolean },
  TCol extends string,
  TParams extends BasePickerParams<TCol>,
  TFilter,
>(props: CatalogPickerProps<TOption, TCol, TParams, TFilter>): ReactElement {
  const { config, ...dynamicProps } = props
  return <ArrayPickerShell<TOption, TCol, TParams, TFilter> {...config} {...dynamicProps} />
}
