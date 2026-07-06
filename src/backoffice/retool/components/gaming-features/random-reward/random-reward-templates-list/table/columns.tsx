import { Badge, TagChips } from '@/backoffice/retool/shared/ui'
import { BoolBadge, dateColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import type { RandomRewardTemplateRow } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-templates-list/model/types'

const TESTID = 'random-reward-templates-list'

/**
 * Column descriptors for the RandomRewardTemplates list. Order mirrors
 * prod's `RandomRewardsTemplatesContainer.rsx` table: id / code / name /
 * prizeTableName / miniGameTypeName / miniGameThemeName / available /
 * active / test / tags / createdAt / modifiedAt / expiresAfterHours.
 * Sortable columns match the ORDER BY whitelist in
 * `db/queries/random_reward_templates_list.sql`. The `tags` column is
 * render-only (text array); sort by tag has no prod equivalent.
 */
export const RANDOM_REWARD_TEMPLATES_COLUMNS: readonly ListColumn<RandomRewardTemplateRow>[] = [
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
  {
    key: 'prizeTableName',
    header: 'Prize Table',
    sortable: true,
    width: '160px',
    render: (r) =>
      r.prizeTableName === null || r.prizeTableName.length === 0 ? <span aria-hidden='true'>—</span> : r.prizeTableName,
  },
  {
    key: 'miniGameTypeName',
    header: 'Mini Game',
    sortable: true,
    width: '140px',
    render: (r) =>
      r.miniGameTypeName === null || r.miniGameTypeName.length === 0 ? (
        <span aria-hidden='true'>—</span>
      ) : (
        <Badge tone='neutral' size='sm'>
          {r.miniGameTypeName}
        </Badge>
      ),
  },
  {
    key: 'miniGameThemeName',
    header: 'Theme',
    sortable: true,
    width: '120px',
    render: (r) =>
      r.miniGameThemeName === null || r.miniGameThemeName.length === 0 ? (
        <span aria-hidden='true'>—</span>
      ) : (
        <Badge tone='neutral' size='sm'>
          {r.miniGameThemeName}
        </Badge>
      ),
  },
  {
    key: 'available',
    header: 'Available',
    sortable: true,
    align: 'center',
    width: '100px',
    render: (r) => <BoolBadge value={r.available} yesTone='success' data-testid={`${TESTID}-available-${r.code}`} />,
  },
  {
    key: 'active',
    header: 'Active',
    sortable: true,
    align: 'center',
    width: '90px',
    render: (r) => <BoolBadge value={r.active} yesTone='success' data-testid={`${TESTID}-active-${r.code}`} />,
  },
  {
    key: 'test',
    header: 'Test',
    sortable: true,
    align: 'center',
    width: '80px',
    render: (r) => <BoolBadge value={r.test} yesTone='warning' data-testid={`${TESTID}-test-${r.code}`} />,
  },
  {
    key: 'tags',
    header: 'Tags',
    render: (r) => <TagChips tags={r.tags} testIdBase={`${TESTID}-tag-${r.code}`} size='sm' />,
  },
  dateColumn<RandomRewardTemplateRow>({
    key: 'createdAt',
    header: 'Created',
    sortable: true,
  }),
  dateColumn<RandomRewardTemplateRow>({
    key: 'modifiedAt',
    header: 'Modified',
    sortable: true,
  }),
  {
    key: 'expiresAfterHours',
    header: 'Expires (h)',
    sortable: true,
    align: 'right',
    width: '110px',
    render: (r) => String(r.expiresAfterHours),
  },
]
