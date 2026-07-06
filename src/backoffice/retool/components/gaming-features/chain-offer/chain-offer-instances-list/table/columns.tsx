import { Badge } from '@/backoffice/retool/shared/ui'
import { dateTimeColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import { featureInstanceStatusTone } from '@/backoffice/retool/components/gaming-features/shared/featureInstanceStatusTone'
import type { ChainOfferInstanceRow } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-instances-list/model/types'

const TESTID = 'chain-offer-instances-list'

/**
 * Column descriptors for the ChainOfferInstances list. Order mirrors
 * prod's ChainOffersInstancesTable: id / remoteId (account) /
 * templateId / templateName / status / available_from / expires_at /
 * created_at / modified_at. Sort keys are camelCase across the React
 * column descriptors AND the SQL ORDER BY whitelist (see
 * `db/queries/chain_offer_instances_list.sql`); since `column.key` is
 * already camelCase, no explicit `sortKey` override is needed — the
 * default `sortKey ?? key` resolution sends the React key straight to
 * the SQL whitelist match.
 */
export const CHAIN_OFFER_INSTANCES_COLUMNS: readonly ListColumn<ChainOfferInstanceRow>[] = [
  {
    key: 'id',
    header: 'ID',
    sortable: true,
    align: 'right',
    width: '80px',
    render: (r) => String(r.id),
  },
  {
    key: 'remoteId',
    header: 'Account',
    sortable: true,
    width: '140px',
    render: (r) => (r.remoteId === null || r.remoteId.length === 0 ? '' : r.remoteId),
  },
  {
    key: 'templateId',
    header: 'Template Id',
    sortable: true,
    align: 'right',
    width: '100px',
    render: (r) => String(r.templateId),
  },
  {
    key: 'templateName',
    header: 'Template',
    sortable: true,
  },
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    width: '120px',
    render: (r) => (
      <Badge
        tone={featureInstanceStatusTone('chainOffer', r.status)}
        size='sm'
        data-testid={`${TESTID}-status-${r.id}`}
      >
        {r.status}
      </Badge>
    ),
  },
  dateTimeColumn<ChainOfferInstanceRow>({
    key: 'availableFrom',
    header: 'Available',
    sortable: true,
    width: '160px',
  }),
  dateTimeColumn<ChainOfferInstanceRow>({
    key: 'expiresAt',
    header: 'Expires',
    sortable: true,
    width: '160px',
  }),
  dateTimeColumn<ChainOfferInstanceRow>({
    key: 'createdAt',
    header: 'Created',
    sortable: true,
    width: '160px',
  }),
  dateTimeColumn<ChainOfferInstanceRow>({
    key: 'modifiedAt',
    header: 'Modified',
    sortable: true,
    width: '160px',
  }),
]
