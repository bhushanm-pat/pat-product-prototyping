import { Badge } from '@/backoffice/retool/shared/ui'
import { dateColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import {
  GAMIFICATION_CONFIG_STATUS_LABEL,
  GAMIFICATION_CONFIG_STATUS_TONE,
} from '@/backoffice/retool/components/gaming-features/gamification/shared/gamificationConfigUi'
import type { GamificationConfigListRow } from '@/backoffice/retool/components/gaming-features/gamification/gamification-configs-list/model/types'

export const GAMIFICATION_CONFIG_COLUMNS: readonly ListColumn<GamificationConfigListRow>[] = [
  {
    key: 'code',
    header: 'Code',
    sortable: true,
    width: '170px',
  },
  {
    key: 'name',
    header: 'Name',
    sortable: true,
    width: '180px',
  },
  {
    key: 'system',
    header: 'System',
    sortable: true,
    width: '125px',
  },
  {
    key: 'rewardOrOutput',
    header: 'Output',
  },
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    width: '120px',
    render: (row) => (
      <Badge
        tone={GAMIFICATION_CONFIG_STATUS_TONE[row.status]}
        size='sm'
        data-testid={`gamification-status-${row.code}`}
      >
        {GAMIFICATION_CONFIG_STATUS_LABEL[row.status]}
      </Badge>
    ),
  },
  dateColumn<GamificationConfigListRow>({
    key: 'modified_at',
    header: 'Updated',
    sortable: true,
    width: '105px',
  }),
]
