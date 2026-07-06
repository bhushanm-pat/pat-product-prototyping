import { Badge, TagChips } from '@/backoffice/retool/shared/ui'
import { dateColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import type { XpVariantRow } from '@/backoffice/retool/components/gaming-features/loyalty/xp-variants-list/model/types'

/**
 * Column descriptors for the XpVariants list. Order matches prod's
 * LoyaltyXPVariantsTable display: id / code / name / display name /
 * abbreviation / active / xp expiration / tags / modified / created.
 */
export const XP_VARIANTS_COLUMNS: readonly ListColumn<XpVariantRow>[] = [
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
    key: 'displayName',
    sortKey: 'displayName',
    header: 'Display name',
    sortable: true,
  },
  {
    key: 'abbreviation',
    header: 'Abbreviation',
    sortable: true,
    width: '120px',
  },
  {
    key: 'active',
    header: 'Active',
    sortable: true,
    align: 'center',
    width: '90px',
    render: (r) =>
      r.active ? (
        <Badge tone='success' size='sm' data-testid={`xp-variants-list-active-${r.code}`}>
          Yes
        </Badge>
      ) : (
        <Badge tone='neutral' size='sm' data-testid={`xp-variants-list-active-${r.code}`}>
          No
        </Badge>
      ),
  },
  {
    key: 'xpExpirationDays',
    header: 'XP Expiration (days)',
    sortable: true,
    align: 'right',
    width: '160px',
    render: (r) => String(r.xpExpirationDays),
  },
  {
    key: 'tags',
    header: 'Tags',
    render: (r) => <TagChips tags={r.tags} testIdBase={`xp-variants-list-tag-${r.code}`} size='sm' />,
  },
  dateColumn<XpVariantRow>({
    key: 'modifiedAt',
    header: 'Modified',
    sortable: true,
  }),
  dateColumn<XpVariantRow>({
    key: 'createdAt',
    header: 'Created',
    sortable: true,
  }),
]
