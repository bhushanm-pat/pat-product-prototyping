import type { DealPeriod, DealValidationResult } from '@/shared/types/deal'
import { validateDealHistory } from '@/shared/utils/dealValidation'
import type { BadgeModel } from '@/backoffice/components/ui/Badge'

export type EditingDealPeriod = Omit<DealPeriod, 'endDate' | 'revSharePercent' | 'fixedFee'> & {
  endDate: string
  revSharePercent: string
  fixedFee: string
}

export type DealPeriodStatus = 'scheduled' | 'past' | 'active'
export type DealStatusBadgeModel = BadgeModel<'info' | 'secondary' | 'success' | 'warning'>
export type DealValidationError = DealValidationResult['errors'][number]

const addOneDay = (isoDate: string): string => {
  const [year = 0, month = 0, day = 0] = isoDate.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + 1)

  const paddedMonth = String(date.getMonth() + 1).padStart(2, '0')
  const paddedDay = String(date.getDate()).padStart(2, '0')

  return `${String(date.getFullYear())}-${paddedMonth}-${paddedDay}`
}

/**
 * Converts a persisted deal period into string-backed inline edit state.
 */
export const periodToEditing = (period: DealPeriod): EditingDealPeriod => ({
  id: period.id,
  startDate: period.startDate,
  endDate: period.endDate ?? '',
  revSharePercent: String(period.revSharePercent),
  fixedFee: String(period.fixedFee),
})

/**
 * Converts inline deal edit state back to persisted deal-period shape.
 */
export const editingToPeriod = (period: EditingDealPeriod): DealPeriod => ({
  id: period.id,
  startDate: period.startDate,
  endDate: period.endDate.trim() === '' ? null : period.endDate,
  revSharePercent: parseFloat(period.revSharePercent) || 0,
  fixedFee: parseFloat(period.fixedFee) || 0,
})

/**
 * Sorts deal periods by ascending start date without mutating input.
 */
export const sortDealPeriods = (periods: readonly DealPeriod[]): DealPeriod[] =>
  [...periods].sort((a, b) => a.startDate.localeCompare(b.startDate))

/**
 * Returns the lifecycle status for a deal period at a supplied ISO day.
 */
export const getDealPeriodStatus = (period: DealPeriod, today: string): DealPeriodStatus => {
  if (period.startDate > today) return 'scheduled'
  if (period.endDate !== null && period.endDate < today) return 'past'

  return 'active'
}

/**
 * Returns the deal-period lifecycle badge model.
 */
export const getDealPeriodStatusBadge = (status: DealPeriodStatus): DealStatusBadgeModel => {
  if (status === 'scheduled') return { label: 'Scheduled', variant: 'info' }
  if (status === 'past') return { label: 'Past', variant: 'secondary' }

  return { label: 'Active', variant: 'success' }
}

/**
 * Badge model for an unsaved deal-history add row.
 */
export const NEW_DEAL_PERIOD_BADGE: DealStatusBadgeModel = { label: 'New', variant: 'warning' }

/**
 * Suggests the next add-row start date from the last closed period, otherwise today.
 */
export const getSuggestedDealStartDate = (periods: readonly DealPeriod[], today: string): string => {
  const lastPeriod = sortDealPeriods(periods).at(-1)
  const lastEndDate = lastPeriod?.endDate ?? null

  return lastEndDate ? addOneDay(lastEndDate) : today
}

/**
 * Filters validation errors to a single deal period.
 */
export const getErrorsForDealPeriod = (
  errors: readonly DealValidationError[],
  periodId: string,
): DealValidationError[] => errors.filter((error) => error.periodId === periodId)

/**
 * Validates an unsaved add-row deal period against existing periods.
 */
export const getNewDealPeriodErrors = (
  periods: readonly DealPeriod[],
  newPeriod: EditingDealPeriod,
): DealValidationError[] =>
  getErrorsForDealPeriod(validateDealHistory([...periods, editingToPeriod(newPeriod)]).errors, newPeriod.id)
