import { ListChrome, ListFilterRow, useListQuery, type UseListQueryResult } from '@/backoffice/retool/shared/list'
import { DateRangeField, InlineInputField, InlineSelectField } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { type ChangeEvent, type FC } from 'react'
import { RANDOM_REWARD_INSTANCES_COLUMNS } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-instances-list/table/columns'
import { useRandomRewardInstancesBridge } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-instances-list/bridge/retoolBridge'
import { FEATURE_INSTANCE_STATUS_FILTER_OPTIONS } from '@/backoffice/retool/components/gaming-features/shared/featureInstanceStatusTone'
import type {
  RandomRewardInstanceRow,
  RandomRewardInstancesFilters,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-instances-list/model/types'

const INITIAL_FILTERS: RandomRewardInstancesFilters = {
  accountId: '',
  status: '',
  templateId: '',
  templateName: '',
  offerCode: '',
  startDate: '',
  endDate: '',
}

const TESTID = 'random-reward-instances-list'

/** Props for the filters row of the random-reward-instances list. */
interface FiltersFormProps {
  list: UseListQueryResult<RandomRewardInstancesFilters>
}

/** Renders the filter inputs (account, template, status, dates, offer code). */
const FiltersForm: FC<FiltersFormProps> = ({ list }) => {
  const onText =
    (key: keyof RandomRewardInstancesFilters) =>
    (e: ChangeEvent<HTMLInputElement>): void =>
      list.setFilter(key, e.target.value)
  const onStatusChange = (e: ChangeEvent<HTMLSelectElement>): void => {
    list.setFilter('status', e.target.value)
  }
  return (
    <ListFilterRow>
      <InlineInputField
        data-testid={`${TESTID}-account-id`}
        label='Account ID'
        value={list.filters.accountId}
        onChange={onText('accountId')}
        placeholder='Account id'
      />
      <InlineInputField
        data-testid={`${TESTID}-template-id`}
        label='Template ID'
        value={list.filters.templateId}
        onChange={onText('templateId')}
        placeholder='Template numeric id'
      />
      <InlineInputField
        data-testid={`${TESTID}-template-name`}
        label='Template name'
        value={list.filters.templateName}
        onChange={onText('templateName')}
        placeholder='Prefix match'
      />
      <InlineSelectField
        data-testid={`${TESTID}-status`}
        label='Status'
        value={list.filters.status}
        onChange={onStatusChange}
        options={FEATURE_INSTANCE_STATUS_FILTER_OPTIONS.randomReward}
        placeholder='All'
      />
      <DateRangeField
        data-testid={`${TESTID}-created`}
        label='Created'
        startValue={list.filters.startDate}
        endValue={list.filters.endDate}
        onStartChange={(next) => list.setFilter('startDate', next)}
        onEndChange={(next) => list.setFilter('endDate', next)}
      />
      <InlineInputField
        data-testid={`${TESTID}-offer-code`}
        label='Offer code'
        value={list.filters.offerCode}
        onChange={onText('offerCode')}
        placeholder='Paste purchase offer code'
      />
    </ListFilterRow>
  )
}

/**
 * Random Reward Instances list page (the React replacement for the
 * `RandomRewardInstancesView`-screen native widget chain). Filters
 * mirror prod's `RewardInstancesSearchToggle.js` form: accountId,
 * status, templateId, templateName, offerCode, created-range
 * start/end. The prod `email` field is dropped because
 * `random_reward.accounts` has no email column in the demo schema —
 * see `docs/reports/random-reward-instance-schema.md`. Read-only: no
 * row click → editor (random-reward instances are issued by the
 * service, not user-creatable). Server pagination + sort + refresh
 * wire through `useListQuery` + `useRandomRewardInstancesBridge`.
 */
export const RandomRewardInstancesList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<RandomRewardInstancesFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 10,
  })
  const bridge = useRandomRewardInstancesBridge(list)
  return (
    <ListChrome<RandomRewardInstancesFilters, RandomRewardInstanceRow>
      testId={TESTID}
      title='Random Reward Instances'
      list={list}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} />}
      columns={RANDOM_REWARD_INSTANCES_COLUMNS}
      rowKey={(r) => String(r.id)}
      copyAction={{
        field: 'remoteId',
        ariaLabel: 'Copy account ID',
        onCopy: bridge.copyText,
      }}
      emptyMessage='No random reward instances match the current filters.'
    />
  )
}
