import { isPresentMessage } from '@/backoffice/retool/shared/validation'

/**
 * Shared `summary` text builder for the reward-picker `<FormCard>`
 * `summary` slot. Each reward type declares its primary scalar field
 * (`gcAmount`, `scAmount`, `rewardCode`, …) and feeds it here together
 * with the matching error string. Replaces the inlined ternary that
 * GcCoinForm, ScCoinForm, and the extended reward forms all duplicated:
 *
 *   const summary = hasError ? error : value.length > 0 ? value : '—'
 */
export function fieldSummary(value: string, error: string | undefined): string {
  if (isPresentMessage(error)) return error
  return value.length > 0 ? value : '—'
}

/** True when the optional string carries a present validation message. */
export function hasMessage(v: string | undefined): boolean {
  return isPresentMessage(v)
}
