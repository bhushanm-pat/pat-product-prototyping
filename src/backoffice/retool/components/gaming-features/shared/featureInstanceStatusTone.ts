import type { SelectOption } from '@/backoffice/retool/shared/ui'

export type FeatureInstanceKind = 'chainOffer' | 'questline' | 'randomReward'
export type FeatureInstanceStatusTone = 'neutral' | 'success' | 'warning' | 'danger'

/**
 * Feature-instance status filter options. Chain-offer and random-reward mirror
 * prod's four Retool dropdown values; questline also exposes the synthetic
 * `scheduled` filter that SQL translates into a scheduled-at predicate.
 */
export const FEATURE_INSTANCE_STATUS_FILTER_OPTIONS: Record<FeatureInstanceKind, readonly SelectOption[]> = {
  chainOffer: [
    { value: 'assigned', label: 'Assigned' },
    { value: 'completed', label: 'Completed' },
    { value: 'expired', label: 'Expired' },
    { value: 'retracted', label: 'Retracted' },
  ],
  questline: [
    { value: 'created', label: 'Created' },
    { value: 'unclaimed', label: 'Unclaimed' },
    { value: 'claimed', label: 'Claimed' },
    { value: 'completed', label: 'Completed' },
    { value: 'expired', label: 'Expired' },
    { value: 'retracted', label: 'Retracted' },
    { value: 'scheduled', label: 'Scheduled' },
  ],
  randomReward: [
    { value: 'assigned', label: 'Assigned' },
    { value: 'completed', label: 'Completed' },
    { value: 'expired', label: 'Expired' },
    { value: 'retracted', label: 'Retracted' },
  ],
}

const INSTANCE_STATUS_TONE: Record<FeatureInstanceKind, Record<string, FeatureInstanceStatusTone>> = {
  chainOffer: {
    scheduled: 'warning',
    assigned: 'success',
    completed: 'success',
    expired: 'neutral',
    retracted: 'danger',
    replaced: 'neutral',
  },
  questline: {
    created: 'neutral',
    unclaimed: 'warning',
    claimed: 'success',
    completed: 'success',
    expired: 'neutral',
    retracted: 'danger',
    scheduled: 'neutral',
  },
  randomReward: {
    assigned: 'warning',
    completed: 'success',
    expired: 'neutral',
    retracted: 'danger',
  },
}

/**
 * Map a feature-instance wire status to the Badge tone used by Retool list columns.
 *
 * Statuses arrive as lowercase strings from mock/prod-shaped queries; unknown
 * future values intentionally fall back to neutral instead of throwing.
 */
export function featureInstanceStatusTone(kind: FeatureInstanceKind, status: string): FeatureInstanceStatusTone {
  return INSTANCE_STATUS_TONE[kind][status.toLowerCase()] ?? 'neutral'
}
