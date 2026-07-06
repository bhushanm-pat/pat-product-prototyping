import { Badge } from '@/backoffice/retool/shared/ui'
import { dateColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import type { PlacePuzzleTemplateRow } from '@/backoffice/retool/components/gaming-features/meta-game/meta-game-templates-list/model/types'

const TESTID = 'meta-game-templates-list'

/** Render a Yes/No badge for the row's `isActive` flag. */
function renderActiveBadge(row: PlacePuzzleTemplateRow): JSX.Element {
  return row.isActive ? (
    <Badge tone='success' size='sm' data-testid={`${TESTID}-active-${row.code}`}>
      Active
    </Badge>
  ) : (
    <Badge tone='neutral' size='sm' data-testid={`${TESTID}-active-${row.code}`}>
      Inactive
    </Badge>
  )
}

/** Column descriptors mirroring prod's MetaGameTemplatesView. */
export const META_GAME_TEMPLATES_COLUMNS: readonly ListColumn<PlacePuzzleTemplateRow>[] = [
  {
    key: 'id',
    header: 'ID',
    sortable: true,
    align: 'right',
    width: '60px',
    render: (r) => String(r.id),
  },
  { key: 'code', header: 'Code', sortable: true, width: '260px' },
  { key: 'name', header: 'Name', sortable: true },
  { key: 'gameType', header: 'Game Type', sortable: true, width: '140px' },
  {
    key: 'isActive',
    header: 'Active',
    align: 'center',
    width: '110px',
    render: renderActiveBadge,
  },
  {
    key: 'expiresAfterHours',
    header: 'Expires (hours)',
    align: 'right',
    width: '120px',
    render: (r) => r.expiresAfterHours.toString(),
  },
  {
    key: 'levelsCount',
    header: 'Levels',
    align: 'right',
    width: '90px',
    render: (r) => String(r.levelsCount),
  },
  dateColumn<PlacePuzzleTemplateRow>({
    key: 'createdAt',
    header: 'Created',
    sortable: true,
  }),
  dateColumn<PlacePuzzleTemplateRow>({
    key: 'modifiedAt',
    header: 'Modified',
    sortable: true,
  }),
]
