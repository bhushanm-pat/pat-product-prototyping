// Shared constants + helpers + error-shape types used by both the top-level
// validator and the per-record validators. Extracted to keep each file under
// 500 lines.

import { requireHttpsUrl as requireHttpsUrlImpl } from '@/backoffice/retool/shared/validation'
import type { Quest } from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'

// ── Constants — mirror prod @Min/@Max/@Size annotations ──────────────────

/** Minimum minutes for any of the timer fields (prod @Min(1)). */
export const MIN_MINUTES = 1
/** Maximum minutes — prod CreateOrUpdateQuestlineTemplateAdminRequest:31 = 25632 hours = 1_537_920 minutes. */
export const MAX_MINUTES = 25_632 * 60
/** Maximum quest count (prod QuestlineMaxQuestsValidator cap = 30). */
export const MAX_QUESTS = 30
/** Quest/template name regex (prod @Pattern). */
export const NAME_REGEX = /^[a-zA-Z0-9 _-]+$/
/** https:// regex (prod @Pattern("^https://.*")). */
export const HTTPS_REGEX = /^https:\/\//

// ── Error-shape types ─────────────────────────────────────────────────────

/** Per-row errors against an action-target entry inside a quest. */
export interface ActionTargetErrors {
  templateCode?: string
  offerCode?: string
  url?: string
  game?: string
}

/** Per-row errors against a quest. */
export interface QuestErrors {
  name?: string
  displayName?: string
  displayDescription?: string
  progressEvent?: string
  unitsToCompletion?: string
  xpVariantCode?: string
  purchaseCurrency?: string
  purchaseOfferTemplateCode?: string
  minAmount?: string
  minWager?: string
  minEntryFee?: string
  maxRank?: string
  actionUrl?: string
  rewardIconUrl?: string
  rewards?: string
  actionTargets?: string
  actionTargetsPerIndex: Map<number, ActionTargetErrors>
}

/** Per-row errors against a milestone. */
export interface MilestoneErrors {
  progressRequiredPercentage?: string
  rewardIconUrl?: string
  rewards?: string
}

/** Per-row errors against a placement entry. */
export interface PlacementErrors {
  placementTemplateId?: string
  type?: string
  theme?: string
  url1?: string
  url2?: string
}

/** Errors against the detail-view block (nested inside TemplateErrors). */
export interface DetailViewErrors {
  type?: string
  listHeaderImageUrl?: string
  listHeaderImageUrlUserLost?: string
  completedHeaderUrl?: string
  linkBackToSelectedQuestlineTemplateCode?: string
  figmaImages?: string
}

// ── Generic helpers ───────────────────────────────────────────────────────

/** Validate a string's trimmed length lies in [min,max]; required if blank. */
export function requireLength(v: string, min: number, max: number, label: string): string | undefined {
  const t = v.trim()
  if (t.length === 0) return `${label} is required.`
  if (t.length < min) return `${label} must be at least ${String(min)} characters.`
  if (t.length > max) return `${label} must be at most ${String(max)} characters.`
  return undefined
}

/** Validate length AND match against a regex (mirrors @Size + @Pattern). */
export function requireLengthAndPattern(
  v: string,
  min: number,
  max: number,
  re: RegExp,
  label: string,
): string | undefined {
  const lenErr = requireLength(v, min, max, label)
  if (lenErr !== undefined) return lenErr
  if (!re.test(v.trim())) {
    return `${label} may contain only letters, digits, spaces, "_" and "-".`
  }
  return undefined
}

/** Validate a value is an https:// URL ≤ 2048 characters. */
export function requireHttpsUrl(v: string, label: string, required: boolean): string | undefined {
  return requireHttpsUrlImpl(v, {
    label,
    required,
    maxLen: 2048,
    messages: { protocol: `${label} must start with https://` },
  })
}

/** Validate a minutes-typed integer field is in [MIN_MINUTES,MAX_MINUTES]. */
export function requireMinutes(v: number | null, label: string): string | undefined {
  if (v === null) return `${label} is required.`
  if (!Number.isInteger(v) || v < MIN_MINUTES || v > MAX_MINUTES) {
    return `${label} must be an integer ${String(MIN_MINUTES)}–${String(MAX_MINUTES)}.`
  }
  return undefined
}

/** Total reward count for a quest (codes + locally staged draft atoms). */
export function rewardCount(q: Quest): number {
  return q.rewardCodes.length + q.randomRewardCodes.length + q.draftRewards.length
}
