import { Badge, TagChips } from '@/backoffice/retool/shared/ui'
import { BoolBadge, dateColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import { startCase } from '@/backoffice/retool/shared/text'
import type { LoyaltySystemRow } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-systems-list/model/types'

const TESTID = 'loyalty-systems-list'

/**
 * Column descriptors for the LoyaltySystems list. Order mirrors prod's
 * `LoyaltySystemsContainer.rsx` table: id / code / locked / active /
 * name / test_only / level_type / xp (variant_name) / levels_cnt /
 * tags / modified / created. Sortable columns match the ORDER BY
 * whitelist in `db/queries/loyalty_systems_list.sql`. The `tags`
 * column is render-only (text array); sort by tag has no prod
 * equivalent.
 */
export const LOYALTY_SYSTEMS_COLUMNS: readonly ListColumn<LoyaltySystemRow>[] = [
  {
    key: 'id',
    header: 'ID',
    sortable: true,
    align: 'right',
    width: '60px',
    render: (r) => String(r.id),
  },
  { key: 'code', header: 'Code', sortable: true, width: '260px' },
  {
    key: 'locked',
    header: 'Locked',
    sortable: true,
    align: 'center',
    width: '90px',
    render: (r) => <BoolBadge value={r.locked} yesTone='warning' data-testid={`${TESTID}-locked-${r.code}`} />,
  },
  {
    key: 'active',
    header: 'Active',
    sortable: true,
    align: 'center',
    width: '90px',
    render: (r) => <BoolBadge value={r.active} yesTone='success' data-testid={`${TESTID}-active-${r.code}`} />,
  },
  { key: 'name', header: 'Name', sortable: true },
  {
    key: 'testOnly',
    header: 'Test Only',
    sortable: true,
    align: 'center',
    width: '100px',
    render: (r) => <BoolBadge value={r.testOnly} yesTone='warning' data-testid={`${TESTID}-testOnly-${r.code}`} />,
  },
  {
    key: 'levelType',
    header: 'Level Type',
    sortable: true,
    width: '120px',
    render: (r) =>
      r.levelType.length === 0 ? (
        <span aria-hidden='true'>—</span>
      ) : (
        <Badge tone='neutral' size='sm'>
          {startCase(r.levelType)}
        </Badge>
      ),
  },
  {
    key: 'variantName',
    header: 'XP',
    sortable: true,
    width: '180px',
    render: (r) =>
      r.variantName === null || r.variantName.length === 0 ? (
        <span aria-hidden='true'>—</span>
      ) : (
        <Badge tone='info' size='sm'>
          {r.variantName}
        </Badge>
      ),
  },
  {
    key: 'levelsCount',
    header: 'Levels',
    sortable: true,
    align: 'right',
    width: '90px',
    render: (r) => String(r.levelsCount),
  },
  {
    key: 'tags',
    header: 'Tags',
    render: (r) => <TagChips tags={r.tags} testIdBase={`${TESTID}-tag-${r.code}`} size='sm' />,
  },
  dateColumn<LoyaltySystemRow>({
    key: 'modifiedAt',
    header: 'Modified',
    sortable: true,
  }),
  dateColumn<LoyaltySystemRow>({
    key: 'createdAt',
    header: 'Created',
    sortable: true,
  }),
]
