import { type ChangeEvent, type FC } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import { Badge, InlineInputField, InlineSelectField } from '@/backoffice/retool/shared/ui'
import {
  dateColumn,
  emptyStringToNull,
  ListChrome,
  ListFilterRow,
  useEditRowActions,
  useCoercedRowList,
  useListQuery,
  type ListColumn,
  type UseListQueryResult,
} from '@/backoffice/retool/shared/list'
import { useListBridgeMirror, useListEditTargetActions, useRetoolCopyBridge } from '@/backoffice/retool/shared/retool'
import {
  CARD_LIFECYCLE_STATUS_LABEL,
  CARD_LIFECYCLE_STATUS_OPTIONS,
  CARD_LIFECYCLE_STATUS_TONE,
  isCardLifecycleStatus,
} from '@/backoffice/retool/components/gaming-features/collectibles/shared/cardLifecycleStatus'
import { coerceCardCollectionRow } from '@/backoffice/retool/components/gaming-features/collectibles/shared/cardCatalogCoerce'
import type { CardCollectionConfig, CardCollectionStatus } from '@/shared/gamification/cardCollections'

interface CardCollectionFilters {
  search: string
  status: '' | CardCollectionStatus
}

interface CardCollectionsBridge {
  rows: readonly CardCollectionConfig[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  fireFetch: () => void
  openEditTarget: (row: CardCollectionConfig) => void
  fireAdd: () => void
  copyText: (value: string) => void
}

const TESTID = 'card-collections-list'

const INITIAL_FILTERS: CardCollectionFilters = {
  search: '',
  status: '',
}

const CARD_COLLECTION_COLUMNS: readonly ListColumn<CardCollectionConfig>[] = [
  { key: 'code', header: 'Code', sortable: true, width: '180px' },
  { key: 'name', header: 'Name', sortable: true, width: '180px' },
  { key: 'owner', header: 'Owner', sortable: true, width: '140px' },
  { key: 'season', header: 'Season', sortable: true, width: '90px', render: (row) => String(row.season) },
  { key: 'sets', header: 'Sets', width: '90px', render: (row) => String(row.sets.length) },
  {
    key: 'cards',
    header: 'Cards',
    width: '90px',
    render: (row) => String(row.sets.reduce((sum, set) => sum + set.cardCount, 0)),
  },
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    width: '120px',
    render: (row) => (
      <Badge tone={CARD_LIFECYCLE_STATUS_TONE[row.status]} size='sm' data-testid={`card-collection-status-${row.code}`}>
        {CARD_LIFECYCLE_STATUS_LABEL[row.status]}
      </Badge>
    ),
  },
  dateColumn<CardCollectionConfig>({ key: 'modified_at', header: 'Updated', sortable: true, width: '105px' }),
]

interface FiltersFormProps {
  list: UseListQueryResult<CardCollectionFilters>
}

const FiltersForm: FC<FiltersFormProps> = ({ list }) => {
  const onSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    list.setFilter('search', event.target.value)
  }
  const onStatusChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    const status = event.target.value
    list.setFilter('status', isCardLifecycleStatus(status) ? status : '')
  }
  return (
    <ListFilterRow>
      <InlineInputField
        data-testid={`${TESTID}-search`}
        label='Search'
        value={list.filters.search}
        onChange={onSearchChange}
        placeholder='Collection, code, owner'
        type='search'
      />
      <InlineSelectField
        data-testid={`${TESTID}-status`}
        label='Status'
        value={list.filters.status}
        onChange={onStatusChange}
        options={CARD_LIFECYCLE_STATUS_OPTIONS}
        placeholder='All statuses'
      />
    </ListFilterRow>
  )
}

function useCardCollectionsBridge(list: UseListQueryResult<CardCollectionFilters>): CardCollectionsBridge {
  const [rawRows] = Retool.useStateArray({
    name: 'rows',
    label: 'Rows',
    description: '{{ cardCollectionsList.data }}',
    initialValue: [],
  })
  const [totalCount] = Retool.useStateNumber({
    name: 'totalCount',
    label: 'Total count',
    description: '{{ cardCollectionsCount.data?.count ?? cardCollectionsList.data?.length ?? 0 }}',
    initialValue: 0,
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description: '{{ cardCollectionsList.isFetching || cardCollectionsCount.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description: "{{ cardCollectionsList.error?.message ?? cardCollectionsCount.error?.message ?? '' }}",
    initialValue: '',
  })
  const [, setFiltersOut] = Retool.useStateObject({
    name: 'filters',
    label: 'Filters (output)',
    inspector: 'hidden',
    initialValue: { search: '', status: '' },
  })
  const [, setSortOut] = Retool.useStateObject({
    name: 'sort',
    label: 'Sort (output)',
    inspector: 'hidden',
    initialValue: { column: '', dir: 'desc' },
  })
  const [, setPageOut] = Retool.useStateNumber({
    name: 'page',
    label: 'Page (output)',
    inspector: 'hidden',
    initialValue: 0,
  })
  const [, setPageSizeOut] = Retool.useStateNumber({
    name: 'pageSize',
    label: 'Page size (output)',
    inspector: 'hidden',
    initialValue: 10,
  })
  const [, setSelectedCode] = Retool.useStateString({
    name: 'selectedCode',
    label: 'Selected row code (output)',
    inspector: 'hidden',
    initialValue: '',
  })
  const fireFetch = Retool.useEventCallback({ name: 'fetch' })
  const fireEditTarget = Retool.useEventCallback({ name: 'editTarget' })
  const fireAddEvent = Retool.useEventCallback({ name: 'add' })
  const copyBridge = useRetoolCopyBridge()
  useListBridgeMirror(list, { setFiltersOut, setSortOut, setPageOut, setPageSizeOut }, fireFetch)
  const { openEditTarget, fireAdd } = useListEditTargetActions<CardCollectionConfig>({
    setSelectedKey: setSelectedCode,
    fireEditTarget,
    fireAddEvent,
    getRowKey: (row) => row.code,
  })
  const rows = useCoercedRowList(rawRows, coerceCardCollectionRow)
  return {
    rows,
    totalCount,
    isFetching,
    errorMessage: emptyStringToNull(errorMessage),
    fireFetch,
    openEditTarget,
    fireAdd,
    copyText: copyBridge.copyText,
  }
}

/** Retool-backed list for configurable card collections. */
export const CardCollectionsList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<CardCollectionFilters>({ initialFilters: INITIAL_FILTERS, initialPageSize: 10 })
  const bridge = useCardCollectionsBridge(list)
  const rowActions = useEditRowActions(bridge.openEditTarget)
  return (
    <ListChrome<CardCollectionFilters, CardCollectionConfig>
      testId={TESTID}
      title='Card Collections'
      list={list}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} />}
      columns={CARD_COLLECTION_COLUMNS}
      rowKey={(row) => row.code}
      addLabel='+ New'
      rowActions={rowActions}
      copyAction={{ field: 'code', ariaLabel: 'Copy code', onCopy: bridge.copyText }}
      emptyMessage='No card collections match the current filters.'
    />
  )
}
