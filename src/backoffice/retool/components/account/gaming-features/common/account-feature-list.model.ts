import type { SelectOption } from '@/backoffice/retool/shared/ui'
import type { FeatureRow } from './types'

/** Account feature list filter presets mirroring prod AccountFeatures sections. */
export type AccountFeatureFilterMode = 'reward' | 'chainOffer' | 'questline' | 'loyalty' | 'xpVariant' | 'metaGame'

/** Filter state shared by account-scoped feature lists. */
export interface AccountFeatureFilters {
  status: string
  type: string
  templateId: string
  templateName: string
  offerCode: string
  search: string
  stateFilter: string
  startDate: string
  endDate: string
}

export const INITIAL_ACCOUNT_FEATURE_FILTERS: AccountFeatureFilters = {
  status: '',
  type: '',
  templateId: '',
  templateName: '',
  offerCode: '',
  search: '',
  stateFilter: '',
  startDate: '',
  endDate: '',
}

export const ACCOUNT_FEATURE_STATUS_OPTIONS: readonly SelectOption[] = [
  { value: 'assigned', label: 'Assigned' },
  { value: 'created', label: 'Created' },
  { value: 'unclaimed', label: 'Unclaimed' },
  { value: 'claimed', label: 'Claimed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'expired', label: 'Expired' },
  { value: 'retracted', label: 'Retracted' },
  { value: 'scheduled', label: 'Scheduled' },
]

export const ACCOUNT_QUESTLINE_TYPE_OPTIONS: readonly SelectOption[] = [
  { value: 'simple_quest', label: 'Simple Quest' },
  { value: 'simple_list_with_bonus', label: 'Simple List With Bonus' },
  { value: 'multireward_quest', label: 'Multireward Quest' },
  { value: 'sequential_quest', label: 'Sequential Quest' },
]

export const ACCOUNT_LOYALTY_STATE_OPTIONS: readonly SelectOption[] = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'silent', label: 'Silent' },
]

/** Apply the account-scoped client filters over already loaded Retool rows. */
export function filterAccountFeatureRows<TRow extends FeatureRow>(
  rows: readonly TRow[],
  filters: AccountFeatureFilters,
  mode: AccountFeatureFilterMode | undefined,
): readonly TRow[] {
  if (mode === undefined) return rows
  return rows.filter((row) => {
    if (!matchesTemplateId(row, filters.templateId)) return false
    if (!matchesAny(row, templateNameKeys(mode), filters.templateName)) {
      return false
    }
    if (!matchesStatus(row, filters.status)) return false
    if (mode === 'questline' && !matchesAny(row, ['type', 'templateType'], filters.type)) {
      return false
    }
    if (!matchesCreatedRange(row, filters.startDate, filters.endDate)) {
      return false
    }
    if (!matchesAny(row, offerCodeKeys, filters.offerCode)) return false
    if (mode === 'loyalty') {
      if (!matchesAny(row, loyaltySearchKeys, filters.search)) return false
      if (!matchesAny(row, ['current_state', 'currentState'], filters.stateFilter)) {
        return false
      }
    }
    if (mode === 'xpVariant' && !matchesAny(row, xpVariantSearchKeys, filters.search)) {
      return false
    }
    return true
  })
}

/** Sort account feature rows by the active shared-list column state. */
export function sortAccountFeatureRows<TRow extends FeatureRow>(
  rows: readonly TRow[],
  column: string,
  dir: 'asc' | 'desc',
): readonly TRow[] {
  if (column.length === 0) return rows
  const sorted = [...rows].sort((a, b) => compareValues(valueText(a[column]), valueText(b[column])))
  return dir === 'asc' ? sorted : sorted.reverse()
}

/** Match any supported prod/camel template id field. */
function matchesTemplateId(row: FeatureRow, query: string): boolean {
  return matchesAny(
    row,
    [
      'template_id',
      'templateId',
      'rewardTemplateId',
      'offerChainTemplateId',
      'questlineTemplateId',
      'loyalty_system_id',
      'loyaltySystemId',
    ],
    query,
  )
}

/** Match status, including prod Questline's virtual scheduled filter. */
function matchesStatus(row: FeatureRow, query: string): boolean {
  if (query.length === 0) return true
  if (query === 'scheduled') {
    return valueText(row.scheduledAt ?? row.scheduled_at).length > 0
  }
  return matchesAny(row, ['status', 'effective_status', 'current_state', 'currentState'], query)
}

/** Match Retool created/assigned ISO date strings against a date range. */
function matchesCreatedRange(row: FeatureRow, startDate: string, endDate: string): boolean {
  if (startDate.length === 0 && endDate.length === 0) return true
  const created = valueText(row.created_at ?? row.createdAt ?? row.assigned_at).slice(0, 10)
  if (created.length === 0) return false
  if (startDate.length > 0 && created < startDate) return false
  if (endDate.length > 0 && created > endDate) return false
  return true
}

/** Return whether any row field contains the normalized query text. */
function matchesAny(row: FeatureRow, keys: readonly string[], query: string): boolean {
  const q = query.trim().toLowerCase()
  if (q.length === 0) return true
  return keys.some((key) => valueText(row[key]).toLowerCase().includes(q))
}

/** Pick template-name fields for the selected feature list. */
function templateNameKeys(mode: AccountFeatureFilterMode): readonly string[] {
  if (mode === 'loyalty') return loyaltySearchKeys
  return ['template_name', 'templateName', 'name', 'displayName', 'display_name']
}

const offerCodeKeys = ['offerCode', 'offer_code', 'code', 'template_code', 'questlineTemplateCode', 'snapshot']

const loyaltySearchKeys = [
  'loyalty_system_name',
  'loyaltySystemName',
  'loyalty_system_code',
  'loyaltySystemCode',
  'name',
  'code',
]

const xpVariantSearchKeys = [
  'name',
  'variantName',
  'display_name',
  'displayName',
  'abbreviation',
  'code',
  'variantCode',
]

/** Convert arbitrary Retool cell values into comparable/filterable text. */
function valueText(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value)
  }
  return JSON.stringify(value)
}

/** Compare numeric strings numerically and other values lexically. */
function compareValues(a: string, b: string): number {
  const an = numericText(a)
  const bn = numericText(b)
  if (Number.isFinite(an) && Number.isFinite(bn)) return an - bn
  return a.localeCompare(b)
}

/** Parse only non-blank numeric text for list sorting. */
function numericText(value: string): number {
  const trimmed = value.trim()
  if (trimmed.length === 0) return Number.NaN
  return Number(trimmed)
}
