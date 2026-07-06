import { Badge, TagChips } from '@/backoffice/retool/shared/ui'
import { BoolBadge, dateColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import type { ChainOfferTemplateRow } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-templates-list/model/types'

const TESTID = 'chain-offer-templates-list'

/**
 * Column descriptors for the ChainOfferTemplates list. Order mirrors
 * prod's ChainOffersTemplatesTable: id / code / name / steps / active /
 * test / mapTypeName ("map") / tags / mapTheme / expiresAfterHours /
 * hidden / time-limited / created / modified.
 */
export const CHAIN_OFFER_TEMPLATES_COLUMNS: readonly ListColumn<ChainOfferTemplateRow>[] = [
  {
    key: 'id',
    header: 'ID',
    sortable: true,
    align: 'right',
    width: '60px',
    render: (r) => String(r.id),
  },
  { key: 'code', header: 'Code', sortable: true, width: '180px' },
  { key: 'name', header: 'Name', sortable: true },
  {
    key: 'steps',
    header: 'Steps',
    sortable: true,
    align: 'right',
    width: '80px',
    render: (r) => String(r.steps),
  },
  {
    key: 'isActive',
    header: 'Active',
    sortable: true,
    align: 'center',
    width: '90px',
    render: (r) => <BoolBadge value={r.isActive} yesTone='success' data-testid={`${TESTID}-isActive-${r.code}`} />,
  },
  {
    key: 'isTest',
    header: 'Test',
    sortable: true,
    align: 'center',
    width: '80px',
    render: (r) => <BoolBadge value={r.isTest} yesTone='warning' data-testid={`${TESTID}-isTest-${r.code}`} />,
  },
  {
    key: 'mapTypeName',
    header: 'Map',
    sortable: true,
    width: '120px',
    render: (r) =>
      r.mapTypeName === null || r.mapTypeName.length === 0 ? (
        <span aria-hidden='true'>—</span>
      ) : (
        <Badge tone='neutral' size='sm'>
          {r.mapTypeName}
        </Badge>
      ),
  },
  {
    key: 'tags',
    header: 'Tags',
    render: (r) => <TagChips tags={r.tags} testIdBase={`${TESTID}-tag-${r.code}`} size='sm' />,
  },
  {
    key: 'mapTheme',
    header: 'Map Theme',
    width: '130px',
    render: (r) => (r.mapTheme === null || r.mapTheme.length === 0 ? <span aria-hidden='true'>—</span> : r.mapTheme),
  },
  {
    key: 'expiresAfterHours',
    header: 'Expires (h)',
    sortable: true,
    align: 'right',
    width: '120px',
    render: (r) => String(r.expiresAfterHours),
  },
  {
    key: 'isHidden',
    header: 'Hidden',
    sortable: true,
    align: 'center',
    width: '90px',
    render: (r) => <BoolBadge value={r.isHidden} yesTone='warning' data-testid={`${TESTID}-isHidden-${r.code}`} />,
  },
  {
    key: 'isTimeLimited',
    header: 'Time Limited',
    sortable: true,
    align: 'center',
    width: '120px',
    render: (r) => (
      <BoolBadge value={r.isTimeLimited} yesTone='warning' data-testid={`${TESTID}-isTimeLimited-${r.code}`} />
    ),
  },
  dateColumn<ChainOfferTemplateRow>({
    key: 'createdAt',
    header: 'Created',
    sortable: true,
  }),
  dateColumn<ChainOfferTemplateRow>({
    key: 'modifiedAt',
    header: 'Modified',
    sortable: true,
  }),
]
