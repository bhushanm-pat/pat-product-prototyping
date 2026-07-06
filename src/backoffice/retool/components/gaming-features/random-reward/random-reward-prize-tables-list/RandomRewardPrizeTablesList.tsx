import {
  ListChrome,
  ListFilterRow,
  ListTagLogicFilters,
  useEditRowActions,
  useListQuery,
  type UseListQueryResult,
} from '@/backoffice/retool/shared/list'
import { InlineInputField } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { type ChangeEvent, type FC } from 'react'
import { RANDOM_REWARD_PRIZE_TABLES_COLUMNS } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-tables-list/table/columns'
import { useRandomRewardPrizeTablesBridge } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-tables-list/bridge/retoolBridge'
import type {
  RandomRewardPrizeTableRow,
  RandomRewardPrizeTablesFilters,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-tables-list/model/types'

const INITIAL_FILTERS: RandomRewardPrizeTablesFilters = {
  search: '',
  tagsCsv: '',
  tagsAnd: '',
  excludeTagsCsv: 'archived,test',
  excludeAnd: '',
}

const TESTID = 'random-reward-prize-tables-list'

/** Props shared by the prize-tables filter sub-forms. */
interface FiltersFormProps {
  list: UseListQueryResult<RandomRewardPrizeTablesFilters>
}

/** Renders the keyword search input for prize tables. */
const KeywordFilters: FC<FiltersFormProps> = ({ list }) => {
  const onSearch = (e: ChangeEvent<HTMLInputElement>): void => list.setFilter('search', e.target.value)
  return (
    <InlineInputField
      data-testid={`${TESTID}-search`}
      label='Search'
      value={list.filters.search}
      onChange={onSearch}
      placeholder='Code, name, or a tag'
      type='search'
    />
  )
}

/** Composes keyword + tag filter rows into the search bar form. */
const FiltersForm: FC<FiltersFormProps> = ({ list }) => (
  <>
    <ListFilterRow>
      <KeywordFilters list={list} />
    </ListFilterRow>
    <ListFilterRow>
      <ListTagLogicFilters list={list} testIdPrefix={TESTID} />
    </ListFilterRow>
  </>
)

/**
 * Random Reward Prize Tables list page (the React replacement for the
 * `RandomRewardPrizeTablesView`-screen native widget chain). Filters
 * mirror prod's `RandomRewardsPrizesContainer.rsx`: free-text keyword
 * search + include/exclude tag CSV with AND/OR logic. The underlying
 * `random_reward.random_reward_prize_table` row has no active/test/
 * hidden booleans, so no further toggles are exposed. Row-level edit
 * handoff is fired only by the rightmost-cell pencil icon — the bare
 * row click does nothing.
 */
export const RandomRewardPrizeTablesList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<RandomRewardPrizeTablesFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 50,
  })
  const bridge = useRandomRewardPrizeTablesBridge(list)
  const rowActions = useEditRowActions(bridge.openEditTarget)
  return (
    <ListChrome<RandomRewardPrizeTablesFilters, RandomRewardPrizeTableRow>
      testId={TESTID}
      title='Prize Tables'
      list={list}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} />}
      columns={RANDOM_REWARD_PRIZE_TABLES_COLUMNS}
      rowKey={(r) => r.code}
      addLabel='+ New'
      rowActions={rowActions}
      emptyMessage='No prize tables match the current filters.'
    />
  )
}
