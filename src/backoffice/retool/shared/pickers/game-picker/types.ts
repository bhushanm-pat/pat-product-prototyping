/**
 * Game-picker domain types. Composed on top of the generic foundation in
 * `@/backoffice/retool/shared/pickers/common`; only the bits specific to the `product`
 * (game) catalog (sortable column union, scope filter, row option shape,
 * search params) live here.
 */

import type {
  BasePickerParams,
  PickerBridge,
  SelectionAvailability as GenericSelectionAvailability,
  SortDir,
} from '@/backoffice/retool/shared/pickers/common'

/** Scope of games the picker draws from. Mirrors prod Retool query flavours:
 *  `active` is questline/loyalty (active provider + enabled supplier), while
 *  `free_spin` is free-spin rewards (supplier freespins_available). */
export type GamePickerScope = 'active' | 'free_spin'

/** Sortable columns in the <GamePicker> table. Keep in sync with the
 *  productsListSearch.sql CASE branches. */
export type GameSortColumn = 'code' | 'name' | 'route' | 'supplierName'

/** Ascending / descending — re-exported for backward compatibility. */
export type GameSortDir = SortDir

/** One row returned by productsListSearch / productsByCodes. */
export interface GameOption {
  code: string
  name: string
  route: string | null
  supplierCode: string
  supplierName: string
  /** Only set on productsByCodes rows — `productsListSearch` rows are
   *  always available by construction and default to `true` in the bridge. */
  isAvailable: boolean
}

/** Server-side query parameters for productsListSearch. */
export interface GamePickerParams extends BasePickerParams<GameSortColumn> {
  scope: GamePickerScope
}

/** Visual classification for a selected code. Aliases the generic
 *  `SelectionAvailability<GameOption>` so existing consumers that imported
 *  the bare name keep compiling. */
export type SelectionAvailability = GenericSelectionAvailability<GameOption>

/** React-facing view of the Retool bridge. Direct alias of the generic
 *  `PickerBridge` parameterised over the game-picker domain shapes — the
 *  game catalog needs no domain-specific extensions (no prefetch, no
 *  capacity gate). */
export type GamePickerBridge = PickerBridge<GameOption, GamePickerScope, GamePickerParams>
