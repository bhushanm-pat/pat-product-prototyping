import {
  ListChrome,
  ListFilterRow,
  useEditRowActions,
  useListQuery,
  type UseListQueryResult,
} from '@/backoffice/retool/shared/list'
import { InlineInputField, TriStateFilter } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { type ChangeEvent, type FC } from 'react'
import { META_GAME_TEMPLATES_COLUMNS } from '@/backoffice/retool/components/gaming-features/meta-game/meta-game-templates-list/table/columns'
import { usePlacePuzzleTemplatesBridge } from '@/backoffice/retool/components/gaming-features/meta-game/meta-game-templates-list/bridge/retoolBridge'
import type {
  PlacePuzzleTemplateRow,
  PlacePuzzleTemplatesFilters,
} from '@/backoffice/retool/components/gaming-features/meta-game/meta-game-templates-list/model/types'

const INITIAL_FILTERS: PlacePuzzleTemplatesFilters = { search: '', active: '' }
const TESTID = 'meta-game-templates-list'

/** Filter row exposed by the search bar. */
const Filters: FC<{
  list: UseListQueryResult<PlacePuzzleTemplatesFilters>
}> = ({ list }) => {
  const onSearch = (e: ChangeEvent<HTMLInputElement>): void => list.setFilter('search', e.target.value)
  const onActive = (next: '' | 'true' | 'false'): void => list.setFilter('active', next)
  return (
    <ListFilterRow>
      <InlineInputField
        data-testid={`${TESTID}-search`}
        label='Search'
        value={list.filters.search}
        onChange={onSearch}
        placeholder='Template name'
        type='search'
      />
      <TriStateFilter data-testid={`${TESTID}-active`} label='Active' value={list.filters.active} onChange={onActive} />
    </ListFilterRow>
  )
}

/**
 * Place-Puzzle (Meta Game) Templates list — replaces the prod
 * `MetaGameTemplatesView` Retool table. Filter set mirrors prod's
 * `ProductsMainContainer.rsx:2019` view: keyword search + active
 * tri-state. Edit handoff fires only via the rightmost-cell action cluster.
 */
export const MetaGameTemplatesList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<PlacePuzzleTemplatesFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 10,
  })
  const bridge = usePlacePuzzleTemplatesBridge(list)
  const rowActions = useEditRowActions(bridge.openEditTarget)
  return (
    <ListChrome<PlacePuzzleTemplatesFilters, PlacePuzzleTemplateRow>
      testId={TESTID}
      title='Meta Game — Place Puzzle Templates'
      list={list}
      bridge={bridge}
      filtersForm={<Filters list={list} />}
      columns={META_GAME_TEMPLATES_COLUMNS}
      rowKey={(r) => r.code}
      addLabel='+ New'
      rowActions={rowActions}
      copyAction={{
        field: 'code',
        ariaLabel: 'Copy code',
        onCopy: bridge.copyText,
      }}
      emptyMessage='No place-puzzle templates match the current filters.'
    />
  )
}
