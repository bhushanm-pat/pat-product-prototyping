import {
  ListChrome,
  ListFilterRow,
  ListTagLogicFilters,
  useEditRowActions,
  useListQuery,
  type UseListQueryResult,
} from '@/backoffice/retool/shared/list'
import { InlineInputField, TriStateFilter } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { type ChangeEvent, type FC } from 'react'
import { RANDOM_REWARD_TEMPLATES_COLUMNS } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-templates-list/table/columns'
import { useRandomRewardTemplatesBridge } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-templates-list/bridge/retoolBridge'
import type {
  RandomRewardTemplateRow,
  RandomRewardTemplatesFilters,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-templates-list/model/types'

const INITIAL_FILTERS: RandomRewardTemplatesFilters = {
  search: '',
  offerCode: '',
  active: '',
  test: '',
  available: '',
  tagsCsv: '',
  tagsAnd: '',
  excludeTagsCsv: 'archived,test',
  excludeAnd: '',
}

const TESTID = 'random-reward-templates-list'

/** Props shared by the templates filter sub-forms. */
interface FiltersFormProps {
  list: UseListQueryResult<RandomRewardTemplatesFilters>
}

/** Renders the keyword search + offer-code lookup inputs. */
const KeywordFilters: FC<FiltersFormProps> = ({ list }) => {
  const onText =
    (key: 'search' | 'offerCode') =>
    (e: ChangeEvent<HTMLInputElement>): void =>
      list.setFilter(key, e.target.value)
  const onTriState =
    (key: 'active' | 'test' | 'available') =>
    (next: '' | 'true' | 'false'): void =>
      list.setFilter(key, next)
  return (
    <>
      <InlineInputField
        data-testid={`${TESTID}-search`}
        label='Search'
        value={list.filters.search}
        onChange={onText('search')}
        placeholder='Code, name, or a tag'
        type='search'
      />
      <InlineInputField
        data-testid={`${TESTID}-offer-code`}
        label='Offer code'
        value={list.filters.offerCode}
        onChange={onText('offerCode')}
        placeholder='Paste purchase offer code'
      />
      <TriStateFilter
        data-testid={`${TESTID}-active`}
        label='Active'
        value={list.filters.active}
        onChange={onTriState('active')}
      />
      <TriStateFilter
        data-testid={`${TESTID}-test`}
        label='Test'
        value={list.filters.test}
        onChange={onTriState('test')}
      />
      <TriStateFilter
        data-testid={`${TESTID}-available`}
        label='Available'
        value={list.filters.available}
        onChange={onTriState('available')}
      />
    </>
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
 * Random Reward Templates list page (the React replacement for the
 * `RandomRewardTemplatesView`-screen native widget chain). Filters
 * mirror prod's `RandomRewardsTemplatesContainer.rsx`: free-text
 * keyword search + purchase-offer-code prefix lookup +
 * active/test/available toggles + include/exclude tag CSV with AND/OR logic.
 * Row-level edit handoff
 * is fired only by the rightmost-cell action icon cluster — the bare row
 * click only reveals row actions.
 */
export const RandomRewardTemplatesList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<RandomRewardTemplatesFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 50,
  })
  const bridge = useRandomRewardTemplatesBridge(list)
  const rowActions = useEditRowActions(bridge.openEditTarget, 'Details')
  return (
    <ListChrome<RandomRewardTemplatesFilters, RandomRewardTemplateRow>
      testId={TESTID}
      title='Random Reward Templates'
      list={list}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} />}
      columns={RANDOM_REWARD_TEMPLATES_COLUMNS}
      rowKey={(r) => r.code}
      addLabel='+ New'
      rowActions={rowActions}
      copyAction={{
        field: 'code',
        ariaLabel: 'Copy code',
        onCopy: bridge.copyText,
      }}
      emptyMessage='No random reward templates match the current filters.'
    />
  )
}
