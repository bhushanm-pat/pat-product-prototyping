import { ListChrome, ListFilterRow, useListQuery, type UseListQueryResult } from '@/backoffice/retool/shared/list'
import { InlineInputField, InlineSelectField } from '@/backoffice/retool/shared/ui'
import { isOneOf } from '@/backoffice/retool/shared/retool'
import { Retool } from '@tryretool/custom-component-support'
import { type ChangeEvent, type FC } from 'react'
import { META_GAME_INSTANCES_COLUMNS } from '@/backoffice/retool/components/gaming-features/meta-game/meta-game-instances-list/table/columns'
import { usePlacePuzzleInstancesBridge } from '@/backoffice/retool/components/gaming-features/meta-game/meta-game-instances-list/bridge/retoolBridge'
import type {
  PlacePuzzleInstanceRow,
  PlacePuzzleInstancesFilters,
} from '@/backoffice/retool/components/gaming-features/meta-game/meta-game-instances-list/model/types'

const INITIAL_FILTERS: PlacePuzzleInstancesFilters = {
  search: '',
  status: 'all',
}

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'expired', label: 'Expired' },
]

const STATUS_FILTER_VALUES: readonly PlacePuzzleInstancesFilters['status'][] = ['all', 'active', 'completed', 'expired']

const TESTID = 'meta-game-instances-list'

/** Filter row for the instances list. */
const Filters: FC<{
  list: UseListQueryResult<PlacePuzzleInstancesFilters>
}> = ({ list }) => {
  const onSearch = (e: ChangeEvent<HTMLInputElement>): void => list.setFilter('search', e.target.value)
  const onStatus = (e: ChangeEvent<HTMLSelectElement>): void => {
    const nextStatus = e.target.value
    if (isOneOf(nextStatus, STATUS_FILTER_VALUES)) list.setFilter('status', nextStatus)
  }
  return (
    <ListFilterRow>
      <InlineInputField
        data-testid={`${TESTID}-search`}
        label='Search'
        value={list.filters.search}
        onChange={onSearch}
        placeholder='ID, account ID, template, account hash'
        type='search'
      />
      <InlineSelectField
        data-testid={`${TESTID}-status`}
        label='Status'
        value={list.filters.status}
        onChange={onStatus}
        options={STATUS_OPTIONS}
      />
    </ListFilterRow>
  )
}

/**
 * Place-Puzzle (Meta Game) Instances list — read-only view of every
 * assigned puzzle instance for the active brand. Mirrors prod
 * `MetaGameInstancesView` search semantics: keyword + status filter +
 * paginate.
 */
export const MetaGameInstancesList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<PlacePuzzleInstancesFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 10,
  })
  const bridge = usePlacePuzzleInstancesBridge(list)
  return (
    <ListChrome<PlacePuzzleInstancesFilters, PlacePuzzleInstanceRow>
      testId={TESTID}
      title='Meta Game — Place Puzzle Instances'
      list={list}
      bridge={bridge}
      filtersForm={<Filters list={list} />}
      columns={META_GAME_INSTANCES_COLUMNS}
      rowKey={(r) => r.code}
      emptyMessage='No place-puzzle instances match the current filters.'
    />
  )
}
