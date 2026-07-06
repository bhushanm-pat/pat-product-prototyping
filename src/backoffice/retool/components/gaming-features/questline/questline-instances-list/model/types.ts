/**
 * Row type for the QuestlineInstances list — column subset of
 * `db/queries/questline_instances_list.sql`. Keys mirror prod
 * `GetQLInstancesQuery.sql` (camelCase aliases): id, code, status,
 * accountId (the account's `remote_id`), templateId, templateCode,
 * templateName, templateType (UPPER-cased), and the timestamps
 * (scheduledAt, expiresAt, completedAt, createdAt, modifiedAt).
 *
 * Prod's `snapshot` JSONB and `templateDisplayName` are not consumed by
 * the GameFeatures Instances list (only the per-account view shows
 * them) so they are dropped from the SELECT — see
 * `docs/reports/questline-instance-schema.md`.
 */
export interface QuestlineInstanceRow {
  id: number
  code: string
  status: string
  accountId: string | null
  templateId: number
  templateCode: string
  templateName: string
  templateType: string
  scheduledAt: string | null
  expiresAt: string | null
  completedAt: string | null
  createdAt: string
  modifiedAt: string
}

/**
 * Filter shape — mirrors prod's `QLInstancesSearchToggle.js` form
 * fields. The `status` field carries the synthetic value `'scheduled'`
 * (mapping to prod's `[...questlineStatuses, 'SCHEDULED']` dropdown);
 * the fetch event script splits that into the SQL `status` and
 * `scheduled` parameters so the SQL whitelist stays clean.
 */
export interface QuestlineInstancesFilters {
  accountId: string
  status: string
  type: string
  templateId: string
  templateName: string
  offerCode: string
  startDate: string
  endDate: string
}
