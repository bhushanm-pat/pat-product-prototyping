import { Badge, TagChips } from '@/backoffice/retool/shared/ui'
import { dateColumn, type ListColumn } from '@/backoffice/retool/shared/list'
import type { RewardTemplateRow } from '@/backoffice/retool/components/gaming-features/rewards/reward-templates-list/model/types'

const REWARD_TYPE_LABEL: Record<string, string> = {
  gc_coin: 'GC',
  sc_coin: 'SC',
  free_spin: 'Free spin',
  random_reward: 'Random',
  xp_variant: 'XP',
  collectible_pack: 'Card Pack',
  avatar_frame: 'Avatar frame',
  avatar: 'Avatar',
  thirdparty_card: 'Card',
  thirdparty_card_reward: 'Card reward',
  purchase_offer: 'Offer',
}

/** Friendly label for a reward-type discriminator (gc_coin, sc_coin, etc.). */
function labelType(t: string): string {
  return REWARD_TYPE_LABEL[t] ?? t
}

/**
 * Column descriptors for the RewardTemplates list. Order matches prod's
 * RewardTemplatesTable display order (id, code, name, active, created_at,
 * modified_at, reward_types, rewards_count) — see
 * `monetisation/.../GameFeatures/src/RewardTemplatesContainer.rsx`.
 */
export const REWARD_TEMPLATES_COLUMNS: readonly ListColumn<RewardTemplateRow>[] = [
  {
    key: 'id',
    header: 'ID',
    sortable: true,
    align: 'right',
    width: '60px',
    render: (r) => String(r.id),
  },
  {
    key: 'code',
    header: 'Code',
    sortable: true,
    width: '160px',
  },
  { key: 'name', header: 'Name', sortable: true },
  {
    key: 'active',
    header: 'Active',
    sortable: true,
    align: 'center',
    width: '100px',
    render: (r) =>
      r.active ? (
        <Badge tone='success' size='sm' data-testid={`reward-list-active-${r.code}`}>
          Yes
        </Badge>
      ) : (
        <Badge tone='neutral' size='sm' data-testid={`reward-list-active-${r.code}`}>
          No
        </Badge>
      ),
  },
  dateColumn<RewardTemplateRow>({
    key: 'created_at',
    sortKey: 'createdAt',
    header: 'Created at',
    sortable: true,
  }),
  // Data field is snake_case (SQL emits `modified_at`); the SQL sort
  // whitelist names it `modifiedAt`, so the column declares both.
  dateColumn<RewardTemplateRow>({
    key: 'modified_at',
    sortKey: 'modifiedAt',
    header: 'Modified at',
    sortable: true,
  }),
  {
    key: 'reward_types',
    header: 'Reward types',
    render: (r) => (
      <TagChips tags={(r.reward_types ?? []).map(labelType)} testIdBase={`reward-list-type-${r.code}`} size='sm' />
    ),
  },
  {
    key: 'rewards_count',
    header: 'Rewards count',
    align: 'right',
    width: '120px',
    render: (r) => String(r.rewards_count),
  },
]
