// Prize-table validation. Returns an inline errors object the editor surfaces
// next to each field + a top-level `list` error for table-level blockers
// (item count, probability sum). Pure — no React.
//
// Validates the EDITOR state: names, probabilities, and the shared-picker's
// draftRewards list (via the picker's own validator). The final
// rewardCodes[] the feature save RPC receives is produced by the two-phase
// save flow (see ADR-0003: draftRewards → rewardAtomsSave → spliceRewardCodes);
// it is therefore non-empty per item whenever draftRewards was non-empty,
// and the picker validator's "at least one reward" rule is sufficient.
//
// Client item-count bounds (3..8) are stricter than the server (2..10 in
// migration 0011). A table the client accepts always passes the server;
// the narrower client window is a product decision recorded in
// docs/reports/random-reward-prize-table-schema.md.

import {
  hasRewardListErrors,
  validateRewardList,
  type RewardListErrors,
  type RewardListValidationConfig,
} from '@/backoffice/retool/shared/pickers/rewards-picker'
import { hasPresentMessageInFields } from '@/backoffice/retool/shared/validation'
import type {
  PrizeItem,
  PrizeTable,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/model/types'
import {
  MAX_PRIZE_ITEMS,
  MIN_PRIZE_ITEMS,
  PROBABILITY_TOTAL_THOUSANDTHS,
  probabilitySumThousandths,
  toThousandths,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/model/helpers'

const NAME_MIN = 3
const NAME_MAX = 256
const NAME_PATTERN = /^[a-zA-Z0-9\s\-%_.?!]+$/
const ITEM_NAME_MIN = 3
const ITEM_NAME_MAX = 256
const ITEM_NAME_PATTERN = /^[a-zA-Z0-9\s\-%_.]+$/
const PROBABILITY_MIN = 0.01
const PROBABILITY_MAX = 100

/** Errors for a single prize item — flattened per-field. */
export interface PrizeItemErrors {
  name?: string
  probability?: string
  /** Errors from the shared RewardPicker's validator over draftRewards. */
  rewards?: RewardListErrors
}

/** Errors for the full prize table — name + per-item + table-level list error. */
export interface PrizeTableErrors {
  name?: string
  /** Top-level blockers (item count, probability sum). */
  list?: string
  perItem: Map<number, PrizeItemErrors>
}

const PRIZE_TABLE_ERROR_KEYS: readonly (keyof PrizeTableErrors)[] = ['name', 'list']
const PRIZE_ITEM_ERROR_KEYS: readonly (keyof PrizeItemErrors)[] = ['name', 'probability']

/** True iff the errors object blocks save. */
export function hasPrizeTableErrors(errors: PrizeTableErrors): boolean {
  if (hasPresentMessageInFields(errors, PRIZE_TABLE_ERROR_KEYS)) return true
  return errors.perItem.size > 0
}

/** Validate the full prize table. Editor entry point. */
export function validatePrizeTable(table: PrizeTable, config: RewardListValidationConfig): PrizeTableErrors {
  const errors: PrizeTableErrors = { perItem: new Map() }
  const nameErr = validateTableName(table.name)
  if (nameErr !== undefined) errors.name = nameErr

  const listErr = validateItemShape(table.prizeItems)
  if (listErr !== undefined) errors.list = listErr

  table.prizeItems.forEach((item, i) => {
    const ie = validatePrizeItem(item, config)
    if (hasAnyKey(ie)) errors.perItem.set(i, ie)
  })

  return errors
}

/** Validate the prize-table name (prod min/max + regex). */
function validateTableName(name: string): string | undefined {
  const trimmed = name.trim()
  if (trimmed.length === 0) return 'Name is required.'
  if (trimmed.length < NAME_MIN) {
    return `Name must be at least ${String(NAME_MIN)} characters.`
  }
  if (trimmed.length > NAME_MAX) {
    return `Name must be at most ${String(NAME_MAX)} characters.`
  }
  if (!NAME_PATTERN.test(trimmed)) {
    return 'Name can only contain letters, numbers, spaces, and - % _ . ? !.'
  }
  return undefined
}

/** Validate the prize-items list shape (count bounds + probability sum). */
function validateItemShape(items: readonly PrizeItem[]): string | undefined {
  if (items.length < MIN_PRIZE_ITEMS) {
    return `Prize table needs at least ${String(MIN_PRIZE_ITEMS)} items.`
  }
  if (items.length > MAX_PRIZE_ITEMS) {
    return `Prize table can hold at most ${String(MAX_PRIZE_ITEMS)} items.`
  }
  const total = probabilitySumThousandths(items)
  if (total !== PROBABILITY_TOTAL_THOUSANDTHS) {
    const totalPct = (total / 1000).toFixed(3)
    return `Total probability: ${totalPct}% — adjust probabilities to sum to 100%.`
  }
  return undefined
}

/**
 * Validate one prize item (name, probability, and the picker's draftRewards
 * list via the shared validator). The draftRewards list is what the user
 * edits through the shared RewardPicker; the save flow translates it into
 * `rewardCodes[]` via rewardAtomsSave, so a non-empty draftRewards on save
 * equals non-empty rewardCodes on the wire. See ADR-0003.
 */
export function validatePrizeItem(item: PrizeItem, config: RewardListValidationConfig): PrizeItemErrors {
  const errors: PrizeItemErrors = {}
  const nameErr = validateItemName(item.name)
  if (nameErr !== undefined) errors.name = nameErr

  const probErr = validateProbability(item.probability)
  if (probErr !== undefined) errors.probability = probErr

  // A loaded item can temporarily keep persisted codes only when hydration
  // returns no detail rows; Phase B still preserves those rewardCodes.
  if (item.draftRewards.length > 0 || item.rewardCodes.length === 0) {
    const rewardErrors = validateRewardList(item.draftRewards, config)
    if (hasRewardListErrors(rewardErrors)) errors.rewards = rewardErrors
  }

  return errors
}

/** Validate one item's name (prod min/max + regex). */
function validateItemName(name: string): string | undefined {
  const trimmed = name.trim()
  if (trimmed.length === 0) return 'Item name is required.'
  if (trimmed.length < ITEM_NAME_MIN) {
    return `Item name must be at least ${String(ITEM_NAME_MIN)} characters.`
  }
  if (trimmed.length > ITEM_NAME_MAX) {
    return `Item name must be at most ${String(ITEM_NAME_MAX)} characters.`
  }
  if (!ITEM_NAME_PATTERN.test(trimmed)) {
    return 'Item name can only contain letters, numbers, spaces, and - % _ .'
  }
  return undefined
}

/** Validate one item's probability (range + 3-decimal precision). */
function validateProbability(p: number): string | undefined {
  if (!Number.isFinite(p)) return 'Probability must be a number.'
  if (p < PROBABILITY_MIN || p > PROBABILITY_MAX) {
    return `Probability must be ${String(PROBABILITY_MIN)}–${String(PROBABILITY_MAX)}%.`
  }
  // 3-decimal precision: p * 1000 must round-trip to an integer.
  const t = toThousandths(p)
  if (Math.abs(p * 1000 - t) > 0.001) {
    return 'Probability supports at most 3 decimal places.'
  }
  return undefined
}

/** True when a per-item error object carries any non-empty error. */
function hasAnyKey(e: PrizeItemErrors): boolean {
  if (hasPresentMessageInFields(e, PRIZE_ITEM_ERROR_KEYS)) return true
  if (e.rewards !== undefined && hasRewardListErrors(e.rewards)) return true
  return false
}
