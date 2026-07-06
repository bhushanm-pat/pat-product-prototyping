import { Badge } from '@/backoffice/retool/shared/ui'
import { BoolBadge, dateColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import type { RandomRewardThemeRow } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-themes-list/model/types'

const TESTID = 'random-reward-themes-list'

/**
 * Column descriptors for the RandomRewardThemes list. Every column maps
 * directly to a SELECT-list field in `db/queries/random_reward_themes_list.sql`:
 * id / code / name / featureKey / miniGameTypeFeatureKey / hasFigmaWheel /
 * hasDetailsJson / modifiedAt / createdAt. Sortable columns match the
 * ORDER BY whitelist in the SQL (`id`, `name`, `modifiedAt`); the rest
 * render unsortable.
 */
export const RANDOM_REWARD_THEMES_COLUMNS: readonly ListColumn<RandomRewardThemeRow>[] = [
  {
    key: 'id',
    header: 'ID',
    sortable: true,
    align: 'right',
    width: '60px',
    render: (r) => String(r.id),
  },
  { key: 'code', header: 'Code', width: '280px' },
  { key: 'name', header: 'Name', sortable: true },
  {
    key: 'featureKey',
    header: 'Feature Key',
    width: '160px',
    render: (r) => (r.featureKey.length === 0 ? <span aria-hidden='true'>—</span> : r.featureKey),
  },
  {
    key: 'miniGameTypeFeatureKey',
    header: 'Mini Game',
    width: '160px',
    render: (r) =>
      r.miniGameTypeFeatureKey === null || r.miniGameTypeFeatureKey.length === 0 ? (
        <span aria-hidden='true'>—</span>
      ) : (
        <Badge tone='neutral' size='sm'>
          {r.miniGameTypeFeatureKey}
        </Badge>
      ),
  },
  {
    key: 'hasFigmaWheel',
    header: 'Figma Wheel',
    align: 'center',
    width: '110px',
    render: (r) => <BoolBadge value={r.hasFigmaWheel} data-testid={`${TESTID}-hasFigmaWheel-${r.code}`} />,
  },
  {
    key: 'hasDetailsJson',
    header: 'Details JSON',
    align: 'center',
    width: '120px',
    render: (r) => <BoolBadge value={r.hasDetailsJson} data-testid={`${TESTID}-hasDetailsJson-${r.code}`} />,
  },
  dateColumn<RandomRewardThemeRow>({
    key: 'modifiedAt',
    header: 'Modified',
    sortable: true,
  }),
  dateColumn<RandomRewardThemeRow>({ key: 'createdAt', header: 'Created' }),
]
