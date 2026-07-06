import { type FC, type ChangeEvent } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import {
  ListChrome,
  ListFilterRow,
  useEditRowActions,
  useListQuery,
  type UseListQueryResult,
} from '@/backoffice/retool/shared/list'
import { DateRangeField, InlineInputField, TriStateFilter } from '@/backoffice/retool/shared/ui'
import { useRewardTemplatesBridge } from '@/backoffice/retool/components/gaming-features/rewards/reward-templates-list/bridge/retoolBridge'
import type {
  RewardTemplateRow,
  RewardTemplatesFilters,
} from '@/backoffice/retool/components/gaming-features/rewards/reward-templates-list/model/types'
import { REWARD_TEMPLATES_COLUMNS } from '@/backoffice/retool/components/gaming-features/rewards/reward-templates-list/table/columns'

const INITIAL_FILTERS: RewardTemplatesFilters = {
  search: '',
  active: '',
  startDate: '',
  endDate: '',
}

const TESTID = 'reward-templates-list'

/** Props for the list's filter row above the table. */
interface FiltersFormProps {
  list: UseListQueryResult<RewardTemplatesFilters>
}

/** Search input, active tri-state, and created-at date range filters. */
const FiltersForm: FC<FiltersFormProps> = ({ list }) => {
  const onSearchChange = (e: ChangeEvent<HTMLInputElement>): void => {
    list.setFilter('search', e.target.value)
  }
  const onActiveChange = (next: '' | 'true' | 'false'): void => {
    list.setFilter('active', next)
  }
  const onStartChange = (next: string): void => {
    list.setFilter('startDate', next)
  }
  const onEndChange = (next: string): void => {
    list.setFilter('endDate', next)
  }
  return (
    <ListFilterRow>
      <InlineInputField
        data-testid={`${TESTID}-search`}
        label='Search'
        value={list.filters.search}
        onChange={onSearchChange}
        placeholder='Name'
        type='search'
      />
      <TriStateFilter
        data-testid={`${TESTID}-active`}
        label='Active'
        value={list.filters.active}
        onChange={onActiveChange}
      />
      <DateRangeField
        data-testid={`${TESTID}-created`}
        label='Created'
        startValue={list.filters.startDate}
        endValue={list.filters.endDate}
        onStartChange={onStartChange}
        onEndChange={onEndChange}
      />
    </ListFilterRow>
  )
}

/**
 * Reward Templates list page (the React replacement for the
 * `RewardTemplatesView` `TableWidget2 + RewardTemplatesSearchForm`
 * pair). Filters mirror prod's RewardTemplatesContainer.rsx: name
 * search, active select, created-at date range. Row-level edit
 * handoff is fired only by the rightmost-cell action icon cluster — the
 * bare row click only reveals row actions.
 */
export const RewardTemplatesList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<RewardTemplatesFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 10,
  })
  const bridge = useRewardTemplatesBridge(list)
  const rowActions = useEditRowActions(bridge.openEditTarget)
  return (
    <ListChrome<RewardTemplatesFilters, RewardTemplateRow>
      testId={TESTID}
      title='Reward Templates'
      list={list}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} />}
      columns={REWARD_TEMPLATES_COLUMNS}
      rowKey={(r) => r.code}
      addLabel='+ New'
      rowActions={rowActions}
      copyAction={{
        field: 'code',
        ariaLabel: 'Copy code',
        onCopy: bridge.copyText,
      }}
      emptyMessage='No reward templates match the current filters.'
    />
  )
}
