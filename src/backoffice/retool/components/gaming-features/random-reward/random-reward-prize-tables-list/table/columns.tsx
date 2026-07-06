import { TagChips } from '@/backoffice/retool/shared/ui'
import { dateColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import type { RandomRewardPrizeTableRow } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-tables-list/model/types'

const TESTID = 'random-reward-prize-tables-list'

/**
 * Column descriptors for the RandomRewardPrizeTables list. Order mirrors
 * prod's `RandomRewardsPrizesTable` (id / code / name / prizes / tags /
 * created / modified) with `prizes` renamed to `itemCount` for
 * camelCase UI parity. Sortable columns match the ORDER BY whitelist in
 * `prize_tables_list.sql`.
 */
export const RANDOM_REWARD_PRIZE_TABLES_COLUMNS: readonly ListColumn<RandomRewardPrizeTableRow>[] = [
  {
    key: 'id',
    header: 'ID',
    sortable: true,
    align: 'right',
    width: '60px',
    render: (r) => String(r.id),
  },
  { key: 'code', header: 'Code', sortable: true, width: '280px' },
  { key: 'name', header: 'Name', sortable: true },
  {
    key: 'itemCount',
    header: 'Items',
    sortable: true,
    align: 'right',
    width: '90px',
    render: (r) => String(r.itemCount),
  },
  {
    key: 'tags',
    header: 'Tags',
    render: (r) => <TagChips tags={r.tags} testIdBase={`${TESTID}-tag-${r.code}`} size='sm' />,
  },
  dateColumn<RandomRewardPrizeTableRow>({
    key: 'modifiedAt',
    header: 'Modified',
    sortable: true,
  }),
  dateColumn<RandomRewardPrizeTableRow>({
    key: 'createdAt',
    header: 'Created',
    sortable: true,
  }),
]
