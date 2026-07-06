import { Badge } from '@/backoffice/retool/shared/ui'
import { dateTimeColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import { featureInstanceStatusTone } from '@/backoffice/retool/components/gaming-features/shared/featureInstanceStatusTone'
import type { RandomRewardInstanceRow } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-instances-list/model/types'

const TESTID = 'random-reward-instances-list'

/**
 * Column descriptors for the RandomRewardInstances list. Order mirrors
 * prod's `ProductsMainContainer.RandomRewardInstancesView` table — id,
 * account remote-id, template id, template name, expires, status,
 * created, modified, code (hidden in prod via `hidden="true"`; surfaced
 * here so the demo list is self-contained without a per-account drill).
 * Sort keys are the column `key` (camelCase) — the SQL whitelist
 * accepts the same camelCase strings, so no sort-key translation is
 * needed across the React/SQL boundary.
 */
export const RANDOM_REWARD_INSTANCES_COLUMNS: readonly ListColumn<RandomRewardInstanceRow>[] = [
  {
    key: 'id',
    header: 'ID',
    sortable: true,
    align: 'right',
    width: '80px',
    render: (r) => String(r.id),
  },
  {
    key: 'remoteId',
    header: 'Account',
    sortable: true,
    width: '140px',
    render: (r) => (r.remoteId === null || r.remoteId.length === 0 ? '' : r.remoteId),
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
    key: 'templateName',
    header: 'Template',
    sortable: true,
    width: '200px',
  },
  dateTimeColumn<RandomRewardInstanceRow>({
    key: 'expiresAt',
    header: 'Expires',
    sortable: true,
    width: '160px',
  }),
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    width: '120px',
    render: (r) => (
      <Badge
        tone={featureInstanceStatusTone('randomReward', r.status)}
        size='sm'
        data-testid={`${TESTID}-status-${r.id}`}
      >
        {r.status}
      </Badge>
    ),
  },
  dateTimeColumn<RandomRewardInstanceRow>({
    key: 'createdAt',
    header: 'Created',
    sortable: true,
    width: '160px',
  }),
  dateTimeColumn<RandomRewardInstanceRow>({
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
