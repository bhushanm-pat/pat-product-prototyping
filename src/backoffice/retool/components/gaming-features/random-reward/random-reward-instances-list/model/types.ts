/**
 * Row type for the RandomRewardInstances list — column subset of
 * `db/queries/random_reward_instances_list.sql`. Keys mirror prod
 * `GetRandomRewardInstancesQueryV2.sql` (camelCase aliases): id, code,
 * status, accountId (the local `accounts.id`), remoteId (the platform
 * `accounts.remote_id`), templateId, templateName, expiresAt,
 * createdAt, modifiedAt.
 *
 * Prod's instance row also carries `snapshot`, `source`, and
 * `source_reference`, but the GameFeatures Instances table never
 * surfaces them (only the per-account view drills into `snapshot`), so
 * they are dropped from the SELECT. See
 * `docs/reports/random-reward-instance-schema.md`.
 */
export interface RandomRewardInstanceRow {
  id: number
  code: string
  status: string
  accountId: number
  remoteId: string | null
  templateId: number
  templateName: string
  expiresAt: string | null
  createdAt: string
  modifiedAt: string
}

/**
 * Filter shape — mirrors prod's `RewardInstancesSearchToggle.js` form
 * fields: accountId, status, templateId, templateName, offerCode,
 * createdRange.start/end. The prod `email` field is dropped because
 * `random_reward.accounts` has no email column in the demo schema —
 * see `docs/reports/random-reward-instance-schema.md`.
 */
export interface RandomRewardInstancesFilters {
  accountId: string
  status: string
  templateId: string
  templateName: string
  offerCode: string
  startDate: string
  endDate: string
}
