import { type FC } from 'react'
import {
  buildInitialPickerParams,
  CatalogPicker,
  Highlighted,
  nameOrCode,
  type CatalogPickerConfig,
  type ColumnDef,
} from '@/backoffice/retool/shared/pickers/common'
import pickerStyles from '@/backoffice/retool/shared/pickers/common/Picker.module.css'
import type { GameOption, GamePickerBridge, GamePickerParams, GamePickerScope, GameSortColumn } from './types'

/**
 * Public API of the reusable `<GamePicker>`. `max` caps the number of game
 * codes that can be staged at once; pass `1` for the common single-select
 * case (free-spin reward game / fallback game) or `Infinity` for unbounded
 * multi-select (questline / loyalty event gameCodes). `value` / `onChange`
 * are array-shaped in all modes — same surface as the offer + random-reward
 * pickers.
 */
export interface GamePickerProps {
  scope: GamePickerScope
  bridge: GamePickerBridge
  max: number
  value: readonly string[]
  onChange: (next: string[]) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  'data-testid': string
}

const COLUMNS: readonly ColumnDef<GameOption, GameSortColumn>[] = [
  {
    key: 'code',
    label: 'Code',
    className: `${pickerStyles.colCode} ${pickerStyles.cellCode}`,
  },
  { key: 'name', label: 'Name', className: pickerStyles.colName },
  {
    key: 'supplierName',
    label: 'Supplier',
    className: `${pickerStyles.colSupplier} ${pickerStyles.cellSubdued}`,
  },
  {
    key: 'route',
    label: 'Route',
    className: `${pickerStyles.colRoute} ${pickerStyles.cellSubdued}`,
    render: (row, q) => (row.route === null || row.route.length === 0 ? '—' : <Highlighted text={row.route} q={q} />),
  },
]

/** Title for the game-picker empty state, varying by whether a search is active. */
function emptyTitle(query: string): string {
  return query.length > 0 ? 'No games match your search.' : 'No games found.'
}

/** Hint copy under the empty title, suggesting search refinements or scope changes. */
function emptyHint(query: string): string {
  return query.length > 0
    ? 'Try a different code, name, route, or supplier.'
    : 'There are no games in the current scope.'
}

/** Placeholder text when no games are staged in the selected pane. */
function selectedEmpty(_max: number | undefined): string {
  return 'No games selected yet. Pick from the list on the right.'
}

/** Build the meta-line under a game's primary label (code · supplier · route). */
function getMetaLine(option: GameOption): string {
  const parts: string[] = [option.code]
  if (option.supplierName.length > 0) parts.push(option.supplierName)
  if (option.route !== null && option.route.length > 0) parts.push(option.route)
  return parts.join(' · ')
}

/** Primary label for a game row — name when present, falling back to code. */
function getPrimaryLabel(option: GameOption): string {
  return nameOrCode(option)
}

/** Initial query params for the game picker keyed by the active scope. */
function buildInitialParams(scope: GamePickerScope): GamePickerParams {
  return {
    ...buildInitialPickerParams('name'),
    scope,
  }
}

const PICKER_CONFIG: CatalogPickerConfig<GameOption, GameSortColumn, GamePickerParams, GamePickerScope> = {
  initialParams: buildInitialParams,
  title: 'Select games',
  columns: COLUMNS,
  getPrimaryLabel,
  getMetaLine,
  getSummaryLabel: getPrimaryLabel,
  nounSingular: 'game',
  nounPlural: 'games',
  searchPlaceholder: 'Search code, name, route, supplier…',
  renderEmptyHint: emptyHint,
  renderEmptyTitle: emptyTitle,
  availableAriaLabel: 'Available games',
  selectedAriaLabel: 'Selected games',
  selectedEmptyLabel: selectedEmpty,
  singleMode: 'replace',
}

/**
 * Pop-up-modal game selector with search, sort, pagination, and a two-pane
 * Selected / Available layout. Thin adapter over the generic `PickerShell`;
 * all picker plumbing (state machine, search-button commit, hydrate-on-open)
 * lives in `@/backoffice/retool/shared/pickers/common`.
 *
 * `max=1` switches to single-select with replace-on-stage UX (clicking a
 * different row swaps the selection). `max>1` is capped multi-select with
 * block-on-overflow (user must remove first to add another). `max=Infinity`
 * is unbounded multi.
 */
export const GamePicker: FC<GamePickerProps> = ({
  max,
  value,
  onChange,
  scope,
  bridge,
  placeholder,
  error,
  disabled,
  'data-testid': testId,
}) => {
  return (
    <CatalogPicker<GameOption, GameSortColumn, GamePickerParams, GamePickerScope>
      config={PICKER_CONFIG}
      max={max}
      value={value}
      onChange={onChange}
      filter={scope}
      bridge={bridge}
      placeholder={placeholder}
      error={error}
      disabled={disabled}
      data-testid={testId}
    />
  )
}
