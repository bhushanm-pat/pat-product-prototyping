/**
 * RTP validation — mirrors prod `validateLoyaltyRtp.js` (300 lines of rules)
 * compressed into typed pure functions. Exported for `validation.ts` to
 * include, kept separate to stay under the per-file lines limit.
 */

import type { LoyaltyRtp } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/model/types'
import type { RtpErrors, SystemErrors } from './validation-types'

const RTP_MIN = 0
const RTP_MAX = 2
const XP_MODIFIER_MIN = 0
const XP_MODIFIER_MAX = 10
const RTP_DESCRIPTION_MAX = 128
const REQUIRED_RTP_CURRENCIES = ['GC', 'SC'] as const

/** Helper: is this RTP row the "default" (both min and max null)? */
export function isDefaultRtp(r: LoyaltyRtp): boolean {
  return r.minRtp === null && r.maxRtp === null
}

/** Returns true if two ranged RTP rows have overlapping min..max windows. */
function rangeOverlap(a: LoyaltyRtp, b: LoyaltyRtp): boolean {
  if (a.minRtp === null || a.maxRtp === null) return false
  if (b.minRtp === null || b.maxRtp === null) return false
  return a.minRtp <= b.maxRtp && b.minRtp <= a.maxRtp
}

/** Validate `minRtp`/`maxRtp` presence, range, and ordering for a non-default row. */
function validateRtpBounds(rtp: LoyaltyRtp, errors: RtpErrors): void {
  if (rtp.minRtp === null) {
    errors.minRtp = 'Min RTP is required.'
  } else if (rtp.minRtp < RTP_MIN || rtp.minRtp > RTP_MAX) {
    errors.minRtp = `Min RTP must be ${String(RTP_MIN)}–${String(RTP_MAX)}.`
  }
  if (rtp.maxRtp === null) {
    errors.maxRtp = 'Max RTP is required.'
  } else if (rtp.maxRtp < RTP_MIN || rtp.maxRtp > RTP_MAX) {
    errors.maxRtp = `Max RTP must be ${String(RTP_MIN)}–${String(RTP_MAX)}.`
  }
  if (rtp.minRtp !== null && rtp.maxRtp !== null && rtp.minRtp >= rtp.maxRtp) {
    errors.maxRtp = 'Max RTP must be greater than min RTP.'
  }
}

/** Validate currency, xpModifier range, and description length for any RTP row. */
function validateRtpCommon(rtp: LoyaltyRtp, errors: RtpErrors): void {
  if (rtp.currency.trim().length === 0) {
    errors.currency = 'Currency is required.'
  }
  const xm = rtp.xpModifier
  if (!Number.isFinite(xm) || xm < XP_MODIFIER_MIN || xm > XP_MODIFIER_MAX) {
    errors.xpModifier = `XP modifier must be ${String(XP_MODIFIER_MIN)}–${String(XP_MODIFIER_MAX)}.`
  }
  if (rtp.description !== null && rtp.description.length > RTP_DESCRIPTION_MAX) {
    errors.description = `Description must be ≤ ${String(RTP_DESCRIPTION_MAX)} chars.`
  }
}

/** Validate a single RTP row, skipping bounds checks for default entries. */
function validateRtpRow(rtp: LoyaltyRtp, isDefault: boolean): RtpErrors {
  const errors: RtpErrors = {}
  validateRtpCommon(rtp, errors)
  if (!isDefault) validateRtpBounds(rtp, errors)
  return errors
}

/** Validate the RTPs array — default-per-currency + range overlap. */
export function validateRtps(rtps: readonly LoyaltyRtp[]): SystemErrors['rtps'] {
  const rows: RtpErrors[] = rtps.map((r) => validateRtpRow(r, isDefaultRtp(r)))
  const result: SystemErrors['rtps'] = { rows }

  const byCurrency = new Map<string, LoyaltyRtp[]>()
  rtps.forEach((r) => {
    const list = byCurrency.get(r.currency) ?? []
    list.push(r)
    byCurrency.set(r.currency, list)
  })
  const issues = collectIssues(byCurrency)
  if (issues.length > 0) result.list = issues.join(' ')
  return result
}

/** Collect cross-row issues per currency: missing/duplicate defaults plus overlaps. */
function collectIssues(byCurrency: Map<string, LoyaltyRtp[]>): string[] {
  const issues: string[] = []
  for (const cur of REQUIRED_RTP_CURRENCIES) {
    if (!byCurrency.has(cur)) issues.push(...defaultEntryIssues(cur, []))
  }
  for (const [cur, list] of byCurrency) {
    if (cur.length === 0) continue
    issues.push(...defaultEntryIssues(cur, list))
    issues.push(...overlapIssues(cur, list))
  }
  return issues
}

/** Verify exactly one default entry exists per currency; return issue strings. */
function defaultEntryIssues(cur: string, list: readonly LoyaltyRtp[]): string[] {
  const defaults = list.filter(isDefaultRtp)
  if (defaults.length === 0) {
    return [`${cur}: exactly one default entry (min+max blank) is required.`]
  }
  if (defaults.length > 1) {
    return [`${cur}: only one default entry is allowed.`]
  }
  return []
}

/** Detect overlapping RTP ranges within a single currency; return issue strings. */
function overlapIssues(cur: string, list: readonly LoyaltyRtp[]): string[] {
  const ranged = list.filter((r) => !isDefaultRtp(r))
  for (let i = 0; i < ranged.length; i += 1) {
    for (let j = i + 1; j < ranged.length; j += 1) {
      const left = ranged[i]
      const right = ranged[j]
      if (left !== undefined && right !== undefined && rangeOverlap(left, right)) {
        return [`${cur}: overlapping RTP ranges detected.`]
      }
    }
  }
  return []
}
