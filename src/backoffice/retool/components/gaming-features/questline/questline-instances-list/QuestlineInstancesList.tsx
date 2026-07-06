import { ListChrome, ListFilterRow, useListQuery, type UseListQueryResult } from '@/backoffice/retool/shared/list'
import { DateRangeField, InlineInputField, InlineSelectField } from '@/backoffice/retool/shared/ui'
import type { SelectOption } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { type ChangeEvent, type FC } from 'react'
import { QUESTLINE_INSTANCES_COLUMNS } from '@/backoffice/retool/components/gaming-features/questline/questline-instances-list/table/columns'
import { useQuestlineInstancesBridge } from '@/backoffice/retool/components/gaming-features/questline/questline-instances-list/bridge/retoolBridge'
import { FEATURE_INSTANCE_STATUS_FILTER_OPTIONS } from '@/backoffice/retool/components/gaming-features/shared/featureInstanceStatusTone'
import type {
  QuestlineInstanceRow,
  QuestlineInstancesFilters,
} from '@/backoffice/retool/components/gaming-features/questline/questline-instances-list/model/types'

const INITIAL_FILTERS: QuestlineInstancesFilters = {
  accountId: '',
  status: '',
  type: '',
  templateId: '',
  templateName: '',
  offerCode: '',
  startDate: '',
  endDate: '',
}

const TESTID = 'questline-instances-list'

/**
 * Type options mirror prod's
 * `ServerConfig.data.questlineTypes.filter(item => ['SIMPLE_QUEST',
 * 'SIMPLE_LIST_WITH_BONUS'].includes(item))` — only two of the six
 * `questline_template.type` CHECK values are user-filterable in the
 * GameFeatures admin (sequential variants are not exposed). Values
 * are sent lowercase to match the SQL filter.
 */
const TYPE_OPTIONS: readonly SelectOption[] = [
  { value: 'simple_quest', label: 'Simple Quest' },
  { value: 'simple_list_with_bonus', label: 'Simple List With Bonus' },
]

/** Props for the questline-instances filter form. */
interface FiltersFormProps {
  list: UseListQueryResult<QuestlineInstancesFilters>
}

/** Renders the questline-instances filter row (account, status, type, etc.). */
const FiltersForm: FC<FiltersFormProps> = ({ list }) => {
  const onText =
    (key: keyof QuestlineInstancesFilters) =>
    (e: ChangeEvent<HTMLInputElement>): void =>
      list.setFilter(key, e.target.value)
  const onStatusChange = (e: ChangeEvent<HTMLSelectElement>): void => {
    list.setFilter('status', e.target.value)
  }
  const onTypeChange = (e: ChangeEvent<HTMLSelectElement>): void => {
    list.setFilter('type', e.target.value)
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
        options={FEATURE_INSTANCE_STATUS_FILTER_OPTIONS.questline}
        placeholder='All'
      />
      <InlineSelectField
        data-testid={`${TESTID}-type`}
        label='Type'
        value={list.filters.type}
        onChange={onTypeChange}
        options={TYPE_OPTIONS}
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
 * Questline Instances list page (the React replacement for the
 * `QuestlinesInstancesView`-screen native widget chain). Filters
 * mirror prod's `QLInstancesSearchToggle.js`: accountId, status (with
 * the synthetic `'scheduled'` value), type, templateId, templateName,
 * offerCode, created-range start/end. Read-only: no row click →
 * editor (questline instances have no editor surface in prod's
 * GameFeatures view). Server pagination + sort + refresh wire through
 * `useListQuery` + `useQuestlineInstancesBridge`.
 */
export const QuestlineInstancesList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<QuestlineInstancesFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 50,
  })
  const bridge = useQuestlineInstancesBridge(list)
  return (
    <ListChrome<QuestlineInstancesFilters, QuestlineInstanceRow>
      testId={TESTID}
      title='Questline Instances'
      list={list}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} />}
      columns={QUESTLINE_INSTANCES_COLUMNS}
      rowKey={(r) => String(r.id)}
      copyAction={{
        field: 'accountId',
        ariaLabel: 'Copy account ID',
        onCopy: bridge.copyText,
      }}
      emptyMessage='No questline instances match the current filters.'
    />
  )
}
