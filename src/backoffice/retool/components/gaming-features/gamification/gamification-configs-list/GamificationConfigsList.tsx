import { type ChangeEvent, type FC } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import {
  ListChrome,
  ListFilterRow,
  useEditRowActions,
  useListQuery,
  type UseListQueryResult,
} from '@/backoffice/retool/shared/list'
import { InlineInputField, InlineSelectField, type SelectOption } from '@/backoffice/retool/shared/ui'
import { useGamificationConfigsBridge } from '@/backoffice/retool/components/gaming-features/gamification/gamification-configs-list/bridge/retoolBridge'
import type {
  GamificationConfigFilters,
  GamificationConfigListRow,
} from '@/backoffice/retool/components/gaming-features/gamification/gamification-configs-list/model/types'
import { GAMIFICATION_CONFIG_COLUMNS } from '@/backoffice/retool/components/gaming-features/gamification/gamification-configs-list/table/columns'
import { isGamificationConfigStatus } from '@/backoffice/retool/components/gaming-features/gamification/shared/gamificationConfigUi'

const INITIAL_FILTERS: GamificationConfigFilters = {
  search: '',
  status: '',
}

const STATUS_FILTER_OPTIONS: readonly SelectOption[] = [
  { value: 'active', label: 'Active' },
  { value: 'draft', label: 'Draft' },
  { value: 'needs_asset', label: 'Needs asset' },
]

const TESTID = 'gamification-configs-list'

interface FiltersFormProps {
  list: UseListQueryResult<GamificationConfigFilters>
}

const FiltersForm: FC<FiltersFormProps> = ({ list }) => {
  const onSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    list.setFilter('search', event.target.value)
  }
  const onStatusChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    const nextStatus = event.target.value
    if (nextStatus.length === 0) {
      list.setFilter('status', '')
      return
    }
    if (isGamificationConfigStatus(nextStatus)) list.setFilter('status', nextStatus)
  }
  return (
    <ListFilterRow>
      <InlineInputField
        data-testid={`${TESTID}-search`}
        label='Search'
        value={list.filters.search}
        onChange={onSearchChange}
        placeholder='Name, code, owner'
        type='search'
      />
      <InlineSelectField
        data-testid={`${TESTID}-status`}
        label='Status'
        value={list.filters.status}
        onChange={onStatusChange}
        options={STATUS_FILTER_OPTIONS}
        placeholder='All statuses'
      />
    </ListFilterRow>
  )
}

function useListTitle(): string {
  const [listTitle] = Retool.useStateString({
    name: 'listTitle',
    label: 'List title',
    description: "{{ selectedGamificationView.title ?? 'Gamification Configs' }}",
    initialValue: 'Gamification Configs',
  })
  return listTitle
}

/** Retool-backed list for achievement, identity, audio, and collection gamification configs. */
export const GamificationConfigsList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const title = useListTitle()
  const list = useListQuery<GamificationConfigFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 10,
  })
  const bridge = useGamificationConfigsBridge(list)
  const rowActions = useEditRowActions(bridge.openEditTarget)
  return (
    <ListChrome<GamificationConfigFilters, GamificationConfigListRow>
      testId={TESTID}
      title={title}
      list={list}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} />}
      columns={GAMIFICATION_CONFIG_COLUMNS}
      rowKey={(row) => row.code}
      addLabel='+ New'
      rowActions={rowActions}
      copyAction={{
        field: 'code',
        ariaLabel: 'Copy code',
        onCopy: bridge.copyText,
      }}
      emptyMessage='No gamification configs match the current filters.'
    />
  )
}
