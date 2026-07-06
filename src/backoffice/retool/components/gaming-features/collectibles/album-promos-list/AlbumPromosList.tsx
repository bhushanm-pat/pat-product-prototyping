import { useMemo, useState, type ChangeEvent, type FC } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import { Badge, InlineInputField, InlineSelectField } from '@/backoffice/retool/shared/ui'
import {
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
  ALBUM_PROMO_STATUS_LABEL,
  ALBUM_PROMO_STATUS_TONE,
  ALBUM_PROMO_TYPE_OPTIONS,
  coerceAlbumPromoConfig,
  isAlbumPromoType,
} from '@/backoffice/retool/components/gaming-features/collectibles/shared/albumPromoUi'
import {
  PROMO_TYPE_LABELS,
  getPromoStatus,
  type AlbumPromoConfig,
  type AlbumPromoType,
} from '@/shared/gamification/albumPromos'

interface AlbumPromoFilters {
  search: string
  type: '' | AlbumPromoType
}

interface AlbumPromosBridge {
  rows: readonly AlbumPromoConfig[]
  totalCount: number
  isFetching: boolean
  errorMessage: string | null
  fireFetch: () => void
  openEditTarget: (row: AlbumPromoConfig) => void
  fireAdd: () => void
  copyText: (value: string) => void
}

const TESTID = 'album-promos-list'

const INITIAL_FILTERS: AlbumPromoFilters = {
  search: '',
  type: '',
}

function formatWindow(promo: AlbumPromoConfig): string {
  const fmt = (iso: string): string => {
    const ms = Date.parse(iso)
    if (Number.isNaN(ms)) return '—'
    return new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }
  return `${fmt(promo.startsAt)} – ${fmt(promo.endsAt)}`
}

function buildColumns(nowMs: number): readonly ListColumn<AlbumPromoConfig>[] {
  return [
    { key: 'name', header: 'Name', sortable: true, width: '170px' },
    { key: 'type', header: 'Type', sortable: true, width: '130px', render: (row) => PROMO_TYPE_LABELS[row.type] },
    {
      key: 'target',
      header: 'Target',
      width: '180px',
      render: (row) => (row.setCode !== undefined ? `${row.albumCode} / ${row.setCode}` : row.albumCode),
    },
    { key: 'window', header: 'Window', width: '140px', render: formatWindow },
    {
      key: 'status',
      header: 'Status',
      width: '110px',
      render: (row) => {
        const status = getPromoStatus(row, nowMs)
        return (
          <Badge tone={ALBUM_PROMO_STATUS_TONE[status]} size='sm' data-testid={`album-promo-status-${row.code}`}>
            {ALBUM_PROMO_STATUS_LABEL[status]}
          </Badge>
        )
      },
    },
  ]
}

interface FiltersFormProps {
  list: UseListQueryResult<AlbumPromoFilters>
}

const FiltersForm: FC<FiltersFormProps> = ({ list }) => {
  const onSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    list.setFilter('search', event.target.value)
  }
  const onTypeChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    const type = event.target.value
    list.setFilter('type', isAlbumPromoType(type) ? type : '')
  }
  return (
    <ListFilterRow>
      <InlineInputField
        data-testid={`${TESTID}-search`}
        label='Search'
        value={list.filters.search}
        onChange={onSearchChange}
        placeholder='Name, collection, set'
        type='search'
      />
      <InlineSelectField
        data-testid={`${TESTID}-type`}
        label='Type'
        value={list.filters.type}
        onChange={onTypeChange}
        options={ALBUM_PROMO_TYPE_OPTIONS}
        placeholder='All types'
      />
    </ListFilterRow>
  )
}

function useAlbumPromosBridge(list: UseListQueryResult<AlbumPromoFilters>): AlbumPromosBridge {
  const [rawRows] = Retool.useStateArray({
    name: 'rows',
    label: 'Rows',
    description: '{{ albumPromosList.data }}',
    initialValue: [],
  })
  const [totalCount] = Retool.useStateNumber({
    name: 'totalCount',
    label: 'Total count',
    description: '{{ albumPromosCount.data?.count ?? albumPromosList.data?.length ?? 0 }}',
    initialValue: 0,
  })
  const [isFetching] = Retool.useStateBoolean({
    name: 'isFetching',
    label: 'Loading',
    description: '{{ albumPromosList.isFetching }}',
    initialValue: false,
  })
  const [errorMessage] = Retool.useStateString({
    name: 'errorMessage',
    label: 'Error message',
    description: "{{ albumPromosList.error?.message ?? '' }}",
    initialValue: '',
  })
  const [, setFiltersOut] = Retool.useStateObject({
    name: 'filters',
    label: 'Filters (output)',
    inspector: 'hidden',
    initialValue: { search: '', type: '' },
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
  const { openEditTarget, fireAdd } = useListEditTargetActions<AlbumPromoConfig>({
    setSelectedKey: setSelectedCode,
    fireEditTarget,
    fireAddEvent,
    getRowKey: (row) => row.code,
  })
  const rows = useCoercedRowList(rawRows, coerceAlbumPromoConfig)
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

/** Retool-backed list for scheduled album promo windows (Town Events). */
export const AlbumPromosList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<AlbumPromoFilters>({ initialFilters: INITIAL_FILTERS, initialPageSize: 10 })
  const bridge = useAlbumPromosBridge(list)
  const rowActions = useEditRowActions(bridge.openEditTarget)
  // Status chips derive from the window vs a render-time snapshot — fresh
  // enough for a mock list (re-derived on every data change).
  const [nowMs] = useState(() => Date.now())
  const columns = useMemo(() => buildColumns(nowMs), [nowMs])
  return (
    <ListChrome<AlbumPromoFilters, AlbumPromoConfig>
      testId={TESTID}
      title='Promos'
      list={list}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} />}
      columns={columns}
      rowKey={(row) => row.code}
      addLabel='+ New'
      rowActions={rowActions}
      copyAction={{ field: 'code', ariaLabel: 'Copy code', onCopy: bridge.copyText }}
      emptyMessage='No promo windows yet. Schedule the first Town Event.'
    />
  )
}
