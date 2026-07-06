import { isOneOf } from '@/backoffice/retool/shared/retool'
import type { SelectOption } from '@/backoffice/retool/shared/ui'
import { hasPresentMessages } from '@/backoffice/retool/shared/validation'
import {
  LOYALTY_EVENT_TYPES,
  LoyaltyEvent,
  LoyaltyEventType,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import type { EventErrors } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/validation'

/** Catalog row for supplier + game-type multiselects. */
export interface GameCatalogOption {
  code: string
  title?: string
}

/** Mirrors prod LoyaltyFormsContainer.rsx:1238-1258. */
export function eventTypeOptions(contestJoinEnabled: boolean): SelectOption[] {
  const base: SelectOption[] = [
    { value: 'purchase_trigger', label: 'Purchase' },
    { value: 'play_trigger', label: 'Turnover' },
  ]
  if (contestJoinEnabled) {
    base.push({ value: 'contest_join_trigger', label: 'Contest join' })
  }
  return base
}

/** Currency options are type-dependent (prod loyaltyEventCurrencyOptions.js). */
export function currencyOptionsFor(type: LoyaltyEventType): readonly SelectOption[] {
  if (type === 'purchase_trigger') return [{ value: 'USD', label: 'USD' }]
  return [
    { value: 'GC', label: 'GC' },
    { value: 'SC', label: 'SC' },
  ]
}

/** Prod threshold label switches between "Min Join Fee" and "Min Play Amount". */
export function thresholdLabel(type: LoyaltyEventType): string {
  return type === 'contest_join_trigger' ? 'Min Join Fee' : 'Min Play Amount'
}

/** Returns true when any field on the loyalty-event row has an error. */
export function hasEventError(errors: EventErrors | undefined): boolean {
  if (errors === undefined) return false
  return hasPresentMessages(Object.values(errors))
}

/**
 * Compute the patch when switching event type. Resets currency to the first
 * valid option and clears the three game filters on purchase triggers.
 */
export function typeChangePatch(event: LoyaltyEvent, nextType: string): Partial<LoyaltyEvent> {
  if (!isOneOf(nextType, LOYALTY_EVENT_TYPES)) return {}
  const type = nextType
  const [firstCurrency] = currencyOptionsFor(type)
  return {
    type,
    currency: firstCurrency?.value ?? event.currency,
    gameCodes: type === 'purchase_trigger' ? [] : event.gameCodes,
    gameSuppliers: type === 'purchase_trigger' ? [] : event.gameSuppliers,
    gameTypes: type === 'purchase_trigger' ? [] : event.gameTypes,
  }
}

/** Project supplier/game-type catalog rows to picker options. */
export function catalogOptions(rows: readonly GameCatalogOption[]): SelectOption[] {
  return rows.map((row) => ({
    value: row.code,
    label: row.title !== undefined && row.title.length > 0 ? row.title : row.code,
  }))
}
