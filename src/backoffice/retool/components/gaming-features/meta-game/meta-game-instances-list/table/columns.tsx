import { Badge } from '@/backoffice/retool/shared/ui'
import { dateTimeColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import type { PlacePuzzleInstanceRow } from '@/backoffice/retool/components/gaming-features/meta-game/meta-game-instances-list/model/types'

const TESTID = 'meta-game-instances-list'

/** Render a colored badge for the row's `status`. */
function renderStatusBadge(row: PlacePuzzleInstanceRow): JSX.Element {
  const tone =
    row.status === 'assigned'
      ? 'success'
      : row.status === 'completed'
        ? 'info'
        : row.status === 'expired'
          ? 'warning'
          : 'neutral'
  return (
    <Badge tone={tone} size='sm' data-testid={`${TESTID}-status-${row.code}`}>
      {row.status}
    </Badge>
  )
}

/** Column descriptors mirroring prod's MetaGameInstancesView. */
export const META_GAME_INSTANCES_COLUMNS: readonly ListColumn<PlacePuzzleInstanceRow>[] = [
  {
    key: 'id',
    header: 'ID',
    sortable: true,
    align: 'right',
    width: '60px',
    render: (r) => String(r.id),
  },
  {
    key: 'accountId',
    header: 'Account ID',
    sortable: true,
    align: 'right',
    width: '110px',
    render: (r) => String(r.accountId),
  },
  {
    key: 'templateId',
    header: 'Template ID',
    sortable: true,
    align: 'right',
    width: '110px',
    render: (r) => String(r.templateId),
  },
  { key: 'templateName', header: 'Template Name', sortable: true },
  {
    key: 'templateCode',
    header: 'Template Code',
    sortable: true,
    width: '240px',
  },
  { key: 'gameType', header: 'Game Type', sortable: true, width: '140px' },
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    align: 'center',
    width: '110px',
    render: renderStatusBadge,
  },
  dateTimeColumn<PlacePuzzleInstanceRow>({
    key: 'createdAt',
    header: 'Created',
    sortable: true,
    width: '160px',
  }),
  dateTimeColumn<PlacePuzzleInstanceRow>({
    key: 'expiresAt',
    header: 'Expires',
    sortable: true,
    width: '160px',
  }),
  dateTimeColumn<PlacePuzzleInstanceRow>({
    key: 'modifiedAt',
    header: 'Modified',
    sortable: true,
    width: '160px',
  }),
]
