/**
 * Public barrel for the generic picker foundation. Domain pickers
 * (`game-picker`, `purchase-offer-picker`, `random-reward-picker`, …) consume
 * `@/backoffice/retool/shared/pickers/common` and compose their own types on top — never reach
 * into the bucket files directly.
 */

// Types
export type { BasePickerParams, ColumnDef, PickerBridge, SelectionAvailability, SortDir } from './types'
export { buildInitialPickerParams, buildStaticInitialPickerParams, DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from './types'

// Pure helpers
export {
  coerceAvailability,
  coerceNullablePgCount,
  coercePositiveIntegerId,
  coerceStringifiedFiniteId,
} from './coercion'
export {
  clampPage,
  compactMetaLine,
  computeDirtyCounts,
  finitePickerMax,
  highlight,
  makeAvailabilityOf,
  makeBuildSummary,
  nameOrCode,
  pageFromOffset,
  type HighlightSegment,
  type SummaryConfig,
} from './helpers'

// State hook + fetch debounce
export {
  splitRowsByStaged,
  useDebouncedFetch,
  useGenericPickerState,
  type OverflowStrategy,
  type PickerController,
  type PickerLocalState,
  type PickerStateOptions,
} from './usePickerState'

// Paginated bridge composer
export {
  usePaginatedCatalogBridge,
  type CatalogBridgeActions,
  type CatalogBridgeState,
  type PaginatedCatalogBridgeOptions,
} from './usePaginatedCatalogBridge'
export {
  defineCatalogBridge,
  getCatalogOptionCode,
  toCatalogBridgeRows,
  useDefinedCatalogBridge,
  type CatalogBridgeEvents,
  type CatalogBridgeHydrateFilter,
  type DefinedCatalogBridge,
  type DefinedCatalogBridgeBindings,
} from './defineCatalogBridge'
export { useClientCatalogPickerBridge, type ClientCatalogPickerBridgeOptions } from './useClientCatalogPickerBridge'

// Components
export { PickerPager } from './PickerPager'
export type { PickerPagerProps } from './PickerPager'
export { PickerTable, Highlighted } from './PickerTable'
export type { PickerTableProps } from './PickerTable'
export { PickerSelected } from './PickerSelected'
export type { PickerSelectedProps } from './PickerSelected'
export { PickerAvailable } from './PickerAvailable'
export type { PickerAvailableProps } from './PickerAvailable'
export { PickerModal } from './PickerModal'
export type { PickerModalProps } from './PickerModal'
export { PickerShell } from './PickerShell'
export type {
  PickerShellBaseProps,
  PickerShellMultiProps,
  PickerShellProps,
  PickerShellSingleProps,
} from './PickerShell'
export { ArrayPickerShell } from './ArrayPickerShell'
export type { ArrayPickerShellProps, ArrayPickerSingleMode } from './ArrayPickerShell'
export { CatalogPicker } from './CatalogPicker'
export type { CatalogPickerConfig, CatalogPickerProps } from './CatalogPicker'

// Hydration of selected codes
export { useHydrateMissingPickerCodes, type HydrateMissingPickerCodesOptions } from './useHydrateMissingPickerCodes'

// Test factories
export { makeBridge, makeClassification } from './testFactories'
