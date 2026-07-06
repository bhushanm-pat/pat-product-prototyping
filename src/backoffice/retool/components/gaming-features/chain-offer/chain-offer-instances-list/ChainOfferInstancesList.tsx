import {
  ListChrome,
  ListFilterRow,
  type RowAction,
  useListQuery,
  type UseListQueryResult,
  ViewDetailsIcon,
} from '@/backoffice/retool/shared/list'
import { DateRangeField, InlineInputField, InlineSelectField } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { type ChangeEvent, type FC, useMemo } from 'react'
import { useChainOfferInstancesBridge } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-instances-list/bridge/retoolBridge'
import type {
  ChainOfferInstanceRow,
  ChainOfferInstancesFilters,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-instances-list/model/types'
import { CHAIN_OFFER_INSTANCES_COLUMNS } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-instances-list/table/columns'
import { FEATURE_INSTANCE_STATUS_FILTER_OPTIONS } from '@/backoffice/retool/components/gaming-features/shared/featureInstanceStatusTone'

const INITIAL_FILTERS: ChainOfferInstancesFilters = {
  accountId: '',
  status: '',
  templateId: '',
  templateName: '',
  offerCode: '',
  startDate: '',
  endDate: '',
}

const TESTID = 'chain-offer-instances-list'

/** Opens the account chain-offer page, mirroring retool/.../GameFeatures/src/ProductsMainContainer.rsx remote_id AccountFeatures jump. */
const OpenAccountIcon: FC = () => (
  <svg
    width='14'
    height='14'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
    focusable='false'
  >
    <path d='M15 3h6v6' />
    <path d='M10 14 21 3' />
    <path d='M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5' />
  </svg>
)

/** Props for the chain-offer instances filters row. */
interface FiltersFormProps {
  list: UseListQueryResult<ChainOfferInstancesFilters>
}

/** Filters row: account, status, template, offer code, created range. */
const FiltersForm: FC<FiltersFormProps> = ({ list }) => {
  const onText =
    (key: keyof ChainOfferInstancesFilters) =>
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
        inputMode='numeric'
        pattern='^[0-9]+$'
      />
      <InlineSelectField
        data-testid={`${TESTID}-status`}
        label='Status'
        value={list.filters.status}
        onChange={onStatusChange}
        options={FEATURE_INSTANCE_STATUS_FILTER_OPTIONS.chainOffer}
        placeholder='All'
      />
      <InlineInputField
        data-testid={`${TESTID}-template-id`}
        label='Template ID'
        value={list.filters.templateId}
        onChange={onText('templateId')}
        placeholder='Template numeric id'
        inputMode='numeric'
        pattern='^[0-9]+$'
      />
      <InlineInputField
        data-testid={`${TESTID}-template-name`}
        label='Template name'
        value={list.filters.templateName}
        onChange={onText('templateName')}
        placeholder='Prefix match'
        pattern="^[a-zA-Z0-9_\-\s'\.\?\!]+$"
      />
      <InlineInputField
        data-testid={`${TESTID}-offer-code`}
        label='Offer code'
        value={list.filters.offerCode}
        onChange={onText('offerCode')}
        placeholder='Paste purchase offer code'
      />
      <DateRangeField
        data-testid={`${TESTID}-created`}
        label='Created'
        startValue={list.filters.startDate}
        endValue={list.filters.endDate}
        onStartChange={(next) => list.setFilter('startDate', next)}
        onEndChange={(next) => list.setFilter('endDate', next)}
      />
    </ListFilterRow>
  )
}

/**
 * Chain Offers Instances list page (the React replacement for the
 * `ChainOfferInstancesView`-screen native widget chain). Filters mirror
 * prod's ChainOffersInstancesSearchToggle.js: accountId, status,
 * templateId, templateName, offerCode, created-range start/end.
 * The "View Details" row action mirrors prod's pencil-eye Action on
 * the table — clicking it stashes the row id into the hidden
 * `selectedId` output and fires the `viewDetails` event so the
 * Retool app side can drive the (still-deferred) details screen.
 * Server pagination + sort + refresh wire through `useListQuery` +
 * `useChainOfferInstancesBridge`.
 */
export const ChainOfferInstancesList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<ChainOfferInstancesFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 50,
  })
  const bridge = useChainOfferInstancesBridge(list)
  const rowActions = useMemo<readonly RowAction<ChainOfferInstanceRow>[]>(
    () => [
      {
        key: 'viewDetails',
        icon: <ViewDetailsIcon />,
        ariaLabel: 'View details',
        onClick: bridge.openViewDetails,
      },
      {
        key: 'openAccount',
        icon: <OpenAccountIcon />,
        ariaLabel: 'Open account',
        onClick: bridge.openAccount,
      },
    ],
    [bridge.openAccount, bridge.openViewDetails],
  )
  return (
    <ListChrome<ChainOfferInstancesFilters, ChainOfferInstanceRow>
      testId={TESTID}
      title='Chain Offers Instances'
      list={list}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} />}
      columns={CHAIN_OFFER_INSTANCES_COLUMNS}
      rowKey={(r) => String(r.id)}
      rowActions={rowActions}
      copyAction={{
        field: 'remoteId',
        ariaLabel: 'Copy remote ID',
        onCopy: bridge.copyText,
      }}
      emptyMessage='No chain offer instances match the current filters.'
    />
  )
}
