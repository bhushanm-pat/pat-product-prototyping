import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import { isPresentMessage } from '@/backoffice/retool/shared/validation'
import type { PrizeItem } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/model/types'
import type { PrizeItemErrors, PrizeTableErrors } from './validation'

/** Heading text for the "Before you save" checklist banner. */
export function checklistHeading(errorCount: number, sumOk: boolean): string {
  if (errorCount > 0) {
    const noun = errorCount === 1 ? 'item needs' : 'items need'
    return `Before you save · ${String(errorCount)} ${noun} attention`
  }
  if (!sumOk) return 'Before you save · balance the probabilities'
  return 'Before you save'
}

/** Build issues for the editor footer checklist. */
export function buildChecklistIssues(
  items: readonly PrizeItem[],
  errors: PrizeTableErrors,
  failingItems: readonly PrizeItem[],
  sum: number,
  sumOk: boolean,
): ValidationIssue[] {
  const out: ValidationIssue[] = []
  if (isPresentMessage(errors.name)) {
    out.push({
      id: 'table-name',
      message: `Name — ${errors.name}`,
      targetTestId: 'prize-table-name',
    })
  }
  if (isPresentMessage(errors.list) && sumOk) {
    out.push({ id: 'list', message: errors.list, targetTestId: 'prize-item' })
  }
  failingItems.forEach((item) => {
    const i = items.indexOf(item)
    const e = errors.perItem.get(i)
    const label = itemIssueLabel(e)
    if (label === null) return
    out.push({
      id: `item-${String(i)}`,
      message: `Item ${String(i + 1)} — ${label}`,
      targetTestId: `prize-item-row-${String(i)}`,
    })
  })
  if (!sumOk) {
    out.push({
      id: 'sum',
      message: `Probabilities sum to ${sum.toFixed(3)}% — use Normalize or Equalize to balance.`,
      targetTestId: 'prize-table-distribution',
    })
  }
  return out
}

/** First human-readable issue on an item (name, probability, rewards). */
export function itemIssueLabel(e: PrizeItemErrors | undefined): string | null {
  if (e === undefined) return null
  if (isPresentMessage(e.name)) return e.name
  if (isPresentMessage(e.probability)) return e.probability
  if (e.rewards !== undefined) {
    if (isPresentMessage(e.rewards.list)) return e.rewards.list
    if (e.rewards.perReward.size > 0) {
      return `${String(e.rewards.perReward.size)} reward(s) need attention.`
    }
  }
  return null
}

/** True when the item has any validation error (name / probability / rewards). */
export function itemHasError(e: PrizeItemErrors | undefined): boolean {
  if (e === undefined) return false
  if (isPresentMessage(e.name)) return true
  if (isPresentMessage(e.probability)) return true
  if (e.rewards !== undefined) {
    if (isPresentMessage(e.rewards.list)) return true
    if (e.rewards.perReward.size > 0) return true
  }
  return false
}
