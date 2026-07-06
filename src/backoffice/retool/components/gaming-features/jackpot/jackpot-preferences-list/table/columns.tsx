import { Badge } from '@/backoffice/retool/shared/ui'
import { BoolBadge, dateColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import type { JackpotPreferenceRow } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preferences-list/model/types'

const TESTID = 'jackpot-preferences-list'

/**
 * Column descriptors for the JackpotPreferences list. Order mirrors prod's
 * `JackpotPreferencesTabsContainer.rsx` table: id / title / type / currency
 * / enabled / opt-in-required / chance / min-contribution / max-contribution
 * / num-of-tiers / tiers / created / modified.
 *
 * Sortable columns: prod's table does not declare a sort spec; demo
 * defaults to id-desc and exposes id / title / modifiedAt as sort handles
 * for usability. Per docs/reports/jackpot-schema.md, the list query has
 * NO server-side sort beyond `ORDER BY p.id DESC` (matches prod). Demo
 * uses client-side sort here.
 */
export const JACKPOT_PREFERENCES_COLUMNS: readonly ListColumn<JackpotPreferenceRow>[] = [
  {
    key: 'id',
    header: 'ID',
    sortable: true,
    align: 'right',
    width: '60px',
    render: (r) => String(r.id),
  },
  {
    key: 'title',
    header: 'Title',
    sortable: true,
    width: '180px',
    render: (r) => (r.title === null || r.title.length === 0 ? <span aria-hidden='true'>—</span> : r.title),
  },
  {
    key: 'type',
    header: 'Type',
    sortable: true,
    width: '110px',
    render: (r) =>
      r.type === null || r.type.length === 0 ? (
        <span aria-hidden='true'>—</span>
      ) : (
        <Badge tone='neutral' size='sm'>
          {r.type}
        </Badge>
      ),
  },
  {
    key: 'currency',
    header: 'Currency',
    sortable: true,
    width: '90px',
    render: (r) => (
      <Badge tone='neutral' size='sm'>
        {r.currency}
      </Badge>
    ),
  },
  {
    key: 'enabled',
    header: 'Enabled',
    sortable: true,
    align: 'center',
    width: '90px',
    render: (r) => <BoolBadge value={r.enabled} yesTone='success' data-testid={`${TESTID}-enabled-${String(r.id)}`} />,
  },
  {
    key: 'optional',
    header: 'Opt-in Required',
    align: 'center',
    width: '120px',
    render: (r) => (
      <BoolBadge value={r.optional} yesTone='warning' data-testid={`${TESTID}-optional-${String(r.id)}`} />
    ),
  },
  {
    key: 'chance',
    header: 'Chance',
    align: 'right',
    width: '100px',
    render: (r) => (r.chance !== null ? r.chance : '—'),
  },
  {
    key: 'minContribution',
    header: 'Min contribution',
    align: 'right',
    width: '130px',
    render: (r) => r.minContribution,
  },
  {
    key: 'maxContribution',
    header: 'Max contribution',
    align: 'right',
    width: '130px',
    render: (r) => (r.maxContribution !== null ? r.maxContribution : '—'),
  },
  {
    key: 'count',
    header: 'Num of tiers',
    align: 'right',
    width: '100px',
    render: (r) => String(r.count),
  },
  {
    key: 'stringAgg',
    header: 'Tiers',
    width: '160px',
    render: (r) => (r.stringAgg === null || r.stringAgg.length === 0 ? <span aria-hidden='true'>—</span> : r.stringAgg),
  },
  dateColumn<JackpotPreferenceRow>({
    key: 'modifiedAt',
    header: 'Modified',
    sortable: true,
  }),
  dateColumn<JackpotPreferenceRow>({
    key: 'createdAt',
    header: 'Created',
    sortable: true,
  }),
]
