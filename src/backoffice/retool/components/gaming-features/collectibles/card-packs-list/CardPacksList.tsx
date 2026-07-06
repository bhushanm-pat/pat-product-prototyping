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
import { coerceCardPackRow } from '@/backoffice/retool/components/gaming-features/collectibles/shared/cardCatalogCoerce'
import type { CardPackConfig, CardPackStatus } from '@/shared/gamification/cardCollections'

interface CardPackFilters {
  search: string
  status: '' | CardPackStatus
}

interface CardPacksBridge {
  rows: readonly CardPackConfig[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  fireFetch: () => void
  openEditTarget: (row: CardPackConfig) => void
  fireAdd: () => void
  copyText: (value: string) => void
}

const TESTID = 'card-packs-list'

const INITIAL_FILTERS: CardPackFilters = {
  search: '',
  status: '',
}

const CARD_PACK_COLUMNS: readonly ListColumn<CardPackConfig>[] = [
  { key: 'code', header: 'Code', sortable: true, width: '155px' },
  { key: 'displayName', header: 'Name', sortable: true, width: '175px' },
  { key: 'collectionCode', header: 'Collection', sortable: true, width: '170px' },
  { key: 'cardCount', header: 'Cards', sortable: true, width: '85px', render: (row) => String(row.cardCount) },
  {
    key: 'guarantee',
    header: 'Guarantee',
    width: '130px',
    render: (row) =>
      row.guaranteedNewCards > 0
        ? `${String(row.guaranteedNewCards)} new`
        : row.guaranteedMinStar > 0
          ? `${String(row.guaranteedMinStar)} star min`
          : 'None',
  },
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    width: '120px',
    render: (row) => (
      <Badge tone={CARD_LIFECYCLE_STATUS_TONE[row.status]} size='sm' data-testid={`card-pack-status-${row.code}`}>
        {CARD_LIFECYCLE_STATUS_LABEL[row.status]}
      </Badge>
    ),
  },
  dateColumn<CardPackConfig>({ key: 'modified_at', header: 'Updated', sortable: true, width: '105px' }),
]

interface FiltersFormProps {
  list: UseListQueryResult<CardPackFilters>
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
        placeholder='Pack, code, collection'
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

function useCardPacksBridge(list: UseListQueryResult<CardPackFilters>): CardPacksBridge {
  const [rawRows] = Retool.useStateArray({
    name: 'rows',
    label: 'Rows',
    description: '{{ cardPacksList.data }}',
    initialValue: [],
  })
  const [totalCount] = Retool.useStateNumber({
    name: 'totalCount',
    label: 'Total count',
    description: '{{ cardPacksCount.data?.count ?? cardPacksList.data?.length ?? 0 }}',
    initialValue: 0,
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description: '{{ cardPacksList.isFetching || cardPacksCount.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description: "{{ cardPacksList.error?.message ?? cardPacksCount.error?.message ?? '' }}",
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
  const { openEditTarget, fireAdd } = useListEditTargetActions<CardPackConfig>({
    setSelectedKey: setSelectedCode,
    fireEditTarget,
    fireAddEvent,
    getRowKey: (row) => row.code,
  })
  const rows = useCoercedRowList(rawRows, coerceCardPackRow)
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

/** Retool-backed list for configurable card packs. */
export const CardPacksList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<CardPackFilters>({ initialFilters: INITIAL_FILTERS, initialPageSize: 10 })
  const bridge = useCardPacksBridge(list)
  const rowActions = useEditRowActions(bridge.openEditTarget)
  return (
    <ListChrome<CardPackFilters, CardPackConfig>
      testId={TESTID}
      title='Card Packs'
      list={list}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} />}
      columns={CARD_PACK_COLUMNS}
      rowKey={(row) => row.code}
      addLabel='+ New'
      rowActions={rowActions}
      copyAction={{ field: 'code', ariaLabel: 'Copy code', onCopy: bridge.copyText }}
      emptyMessage='No card packs match the current filters.'
    />
  )
}
