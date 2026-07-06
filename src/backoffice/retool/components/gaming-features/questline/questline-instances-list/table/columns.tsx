import { formatIsoAsDateTime } from '@/backoffice/retool/shared/datetime'
import { Badge } from '@/backoffice/retool/shared/ui'
import { dateTimeColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import { featureInstanceStatusTone } from '@/backoffice/retool/components/gaming-features/shared/featureInstanceStatusTone'
import type { QuestlineInstanceRow } from '@/backoffice/retool/components/gaming-features/questline/questline-instances-list/model/types'

const TESTID = 'questline-instances-list'

/**
 * Column descriptors for the QuestlineInstances list. Order mirrors
 * prod's `ProductsMainContainer.QLInstancesView` table — id, account
 * remote-id, template id, template code, template name, template type
 * tag, expires, status, created, modified, scheduled, completed (the
 * last three include `completedAt` which prod hides; surfaced here so
 * the demo list is self-contained without needing to drill into a
 * snapshot JSON). Sort keys are camelCase across the board and match
 * the SQL ORDER BY whitelist in `db/queries/questline_instances_list.sql`.
 */
export const QUESTLINE_INSTANCES_COLUMNS: readonly ListColumn<QuestlineInstanceRow>[] = [
  {
    key: 'id',
    header: 'ID',
    sortable: false,
    align: 'right',
    width: '80px',
    render: (r) => String(r.id),
  },
  {
    key: 'accountId',
    header: 'Account',
    sortable: true,
    width: '120px',
    render: (r) => (r.accountId === null || r.accountId.length === 0 ? '' : r.accountId),
  },
  {
    key: 'templateId',
    header: 'Template ID',
    sortable: false,
    align: 'right',
    width: '110px',
    render: (r) => String(r.templateId),
  },
  {
    key: 'templateCode',
    header: 'Template code',
    sortable: false,
    width: '160px',
    render: (r) => r.templateCode,
  },
  {
    key: 'templateName',
    header: 'Template name',
    sortable: true,
    width: '180px',
  },
  {
    key: 'templateType',
    header: 'Type',
    sortable: true,
    width: '160px',
    render: (r) => (
      <Badge tone='neutral' size='sm' data-testid={`${TESTID}-template-type-${r.id}`}>
        {r.templateType}
      </Badge>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    width: '120px',
    render: (r) => (
      <Badge tone={featureInstanceStatusTone('questline', r.status)} size='sm' data-testid={`${TESTID}-status-${r.id}`}>
        {r.status}
      </Badge>
    ),
  },
  {
    key: 'scheduledAt',
    header: 'Scheduled',
    sortable: true,
    width: '160px',
    render: (r) => (r.scheduledAt === null ? 'Not scheduled' : formatIsoAsDateTime(r.scheduledAt)),
  },
  dateTimeColumn<QuestlineInstanceRow>({
    key: 'expiresAt',
    header: 'Expires',
    sortable: true,
    width: '160px',
  }),
  dateTimeColumn<QuestlineInstanceRow>({
    key: 'completedAt',
    header: 'Completed',
    sortable: true,
    width: '160px',
  }),
  dateTimeColumn<QuestlineInstanceRow>({
    key: 'createdAt',
    header: 'Created',
    sortable: true,
    width: '160px',
  }),
  dateTimeColumn<QuestlineInstanceRow>({
    key: 'modifiedAt',
    header: 'Modified',
    sortable: true,
    width: '160px',
  }),
  {
    key: 'code',
    header: 'Code',
    sortable: false,
    width: '220px',
    render: (r) => r.code,
  },
]
