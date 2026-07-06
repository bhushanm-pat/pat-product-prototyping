/**
 * Pure helpers shared between ItemEditor.tsx (orchestrator) and
 * ItemEditorSections.tsx (per-section renderers). Lives in its own module
 * so each component file exports components only — keeps React Fast
 * Refresh and the `react-refresh/only-export-components` lint rule happy.
 */

import type { ChainOfferItemType } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import type { ItemErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'

/** Stable section id used by both anchors and SectionAnchorTarget. */
export function sectionId(index: number, slug: string): string {
  return `item-${String(index)}-${slug}`
}

/** Counts entries in `ItemErrors.rewardErrors` so the anchor row can show
 *  one summary number. */
export function rewardListErrorCount(errors: ItemErrors): number {
  if (errors.rewardErrors === undefined) return 0
  let n = 0
  if (errors.rewardErrors.list !== undefined) n += 1
  for (const re of errors.rewardErrors.perReward.values()) {
    if (re !== undefined) n += 1
  }
  return n
}

/** One-line description for the item kind shown in the editor header. */
export function itemKindHint(type: ChainOfferItemType): string {
  if (type === 'FREE') return 'A free step — pick the reward atoms granted on claim.'
  if (type === 'PURCHASE') return 'A purchase step — player buys exactly one purchase offer to advance.'
  return 'A multi-purchase step — player buys this offer; subsequent items unlock additional purchases.'
}
