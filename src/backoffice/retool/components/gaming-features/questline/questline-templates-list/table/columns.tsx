import { formatIsoAsDate } from '@/backoffice/retool/shared/datetime'
import { Badge, TagChips } from '@/backoffice/retool/shared/ui'
import { BoolBadge, dateColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import { startCase } from '@/backoffice/retool/shared/text'
import type { QuestlineTemplateRow } from '@/backoffice/retool/components/gaming-features/questline/questline-templates-list/model/types'

const TESTID = 'questline-templates-list'

/**
 * Column descriptors for the QuestlineTemplates list. Order mirrors
 * prod's QLTemplatesTable: id / code / name / type / start / end /
 * active / test / tags / created / modified.
 */
export const QUESTLINE_TEMPLATES_COLUMNS: readonly ListColumn<QuestlineTemplateRow>[] = [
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
    key: 'questlineType',
    header: 'Type',
    sortable: true,
    width: '140px',
    render: (r) =>
      r.questlineType.length === 0 ? (
        <span aria-hidden='true'>—</span>
      ) : (
        <Badge tone='neutral' size='sm'>
          {startCase(r.questlineType)}
        </Badge>
      ),
  },
  {
    key: 'availableFrom',
    header: 'Start',
    sortable: true,
    width: '110px',
    render: (r) => (r.availableFrom === null ? <span aria-hidden='true'>—</span> : formatIsoAsDate(r.availableFrom)),
  },
  {
    key: 'availableTo',
    header: 'End',
    sortable: true,
    width: '110px',
    render: (r) => (r.availableTo === null ? <span aria-hidden='true'>—</span> : formatIsoAsDate(r.availableTo)),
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
  dateColumn<QuestlineTemplateRow>({
    key: 'createdAt',
    header: 'Created',
    sortable: true,
  }),
  dateColumn<QuestlineTemplateRow>({
    key: 'modifiedAt',
    header: 'Modified',
    sortable: true,
  }),
]
