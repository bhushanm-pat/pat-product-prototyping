import type { FreeSpinFallback } from '@/backoffice/retool/shared/pickers/rewards-picker/types'
import { blankFallback } from '@/backoffice/retool/shared/pickers/rewards-picker/types'
import type { RewardErrors } from '@/backoffice/retool/shared/pickers/rewards-picker/validation'
import { hasPresentMessageInFields } from '@/backoffice/retool/shared/validation'
export { parseIntegerInput, parseNullableIntegerInput } from './numberInput'
export { readNullableString as nullableTextInput } from '@/backoffice/retool/shared/retool'

/** Prod-compatible max number of fallback free-spin games. */
export const MAX_FREE_SPIN_FALLBACKS = 2

const FREE_SPIN_ERROR_KEYS: readonly (keyof RewardErrors)[] = [
  'gameCode',
  'bonusCodePrefix',
  'count',
  'betValue',
  'betLevel',
]

/** True when any free-spin field or fallback row has a validation error. */
export function hasFreeSpinError(errors: RewardErrors | undefined): boolean {
  if (errors === undefined) return false
  if (hasPresentMessageInFields(errors, FREE_SPIN_ERROR_KEYS)) return true
  if (errors.fallbacks !== undefined && errors.fallbacks.size > 0) return true
  return false
}

/** Pick the first non-empty top-level free-spin error message for the header. */
export function firstFreeSpinError(errors: RewardErrors | undefined): string {
  return errors?.gameCode ?? errors?.bonusCodePrefix ?? errors?.count ?? errors?.betValue ?? errors?.betLevel ?? ''
}

/** Build the collapsed-form summary line shown when the reward card is closed. */
export function buildFreeSpinSummary(game: string, count: number, betValue: string, fallbackCount: number): string {
  const parts: string[] = []
  if (game.length > 0) parts.push(game)
  parts.push(`${String(count)} × ${betValue.length > 0 ? betValue : '—'}`)
  if (fallbackCount > 0) parts.push(`+${String(fallbackCount)} fallback${fallbackCount > 1 ? 's' : ''}`)
  return parts.join(' · ')
}

/** Patch one fallback row by index while preserving row order. */
export function patchFallbackAt(
  fallbacks: readonly FreeSpinFallback[],
  index: number,
  patch: Partial<FreeSpinFallback>,
): FreeSpinFallback[] {
  return fallbacks.map((fallback, fallbackIndex) =>
    fallbackIndex === index ? patchFallback(fallback, patch) : fallback,
  )
}

/** Apply a partial fallback patch while preserving the fixed discriminator. */
function patchFallback(fallback: FreeSpinFallback, patch: Partial<FreeSpinFallback>): FreeSpinFallback {
  return { ...fallback, ...patch, type: 'free_spin' }
}

/** Append a blank fallback when below the prod max; otherwise keep the same list. */
export function appendFallback(fallbacks: readonly FreeSpinFallback[]): FreeSpinFallback[] {
  if (fallbacks.length >= MAX_FREE_SPIN_FALLBACKS) return [...fallbacks]
  return [...fallbacks, blankFallback()]
}
