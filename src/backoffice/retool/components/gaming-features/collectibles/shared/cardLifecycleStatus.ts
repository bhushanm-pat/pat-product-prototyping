import type { SelectOption } from '@/backoffice/retool/shared/ui'
import type { CardCollectionStatus, CardPackStatus } from '@/shared/gamification/cardCollections'

export type CardLifecycleStatus = CardCollectionStatus | CardPackStatus

/** Shared card collection/pack status filter options. */
export const CARD_LIFECYCLE_STATUS_OPTIONS: readonly SelectOption[] = [
  { value: 'active', label: 'Active' },
  { value: 'draft', label: 'Draft' },
  { value: 'retired', label: 'Retired' },
]

/** Labels used by card collection/pack status badges. */
export const CARD_LIFECYCLE_STATUS_LABEL: Record<CardLifecycleStatus, string> = {
  active: 'Active',
  draft: 'Draft',
  retired: 'Retired',
}

/** Badge tones used by card collection/pack status columns. */
export const CARD_LIFECYCLE_STATUS_TONE: Record<CardLifecycleStatus, 'neutral' | 'warning' | 'success'> = {
  active: 'success',
  draft: 'warning',
  retired: 'neutral',
}

/** Return true when a raw Retool value is a supported card lifecycle status. */
export function isCardLifecycleStatus(value: unknown): value is CardLifecycleStatus {
  return value === 'active' || value === 'draft' || value === 'retired'
}
