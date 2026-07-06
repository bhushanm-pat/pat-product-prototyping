import { rowNumber } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-catalog-pickers'
import type {
  AccountFeaturePayload,
  FeatureRow,
} from '@/backoffice/retool/components/account/gaming-features/common/types'
import { readBoolean, readStringOrNumber } from '@/backoffice/retool/shared/retool'

const UUID_PATTERN = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/

/** Build prod create-for-account body from selected template id/code fields. */
export function buildQuestlineCreatePayload(
  accountId: number,
  selected: FeatureRow | undefined,
  options: {
    availableFrom: string | null
    overwriteExistingInstance: boolean
  },
): AccountFeaturePayload {
  const payload: AccountFeaturePayload = {
    accountId,
    overwriteExistingInstance: options.overwriteExistingInstance,
    availableFrom: options.availableFrom,
  }
  const templateCode = templateUuid(selected)
  if (templateCode !== null) payload.questlineTemplateCode = templateCode
  const templateId = rowNumber(selected, 'id')
  if (templateId > 0) payload.questlineTemplateId = templateId
  return payload
}

/** Return the prod Retool assignment blocker for time-limited Questline templates. */
export function questlineUnavailableReason(row: FeatureRow | undefined, nowMs = Date.now()): string | null {
  if (row === undefined || !boolValue(row.time_limited ?? row.timeLimited)) {
    return null
  }
  const startAt = timestampValue(row.start_at ?? row.startAt ?? row.availableFrom)
  if (startAt !== null && startAt > nowMs) {
    return `Template not yet active (starts at ${formatTimestamp(startAt)})`
  }
  const endAt = timestampValue(row.end_at ?? row.endAt ?? row.availableTo)
  if (endAt !== null && endAt < nowMs) {
    return `Template expired (ended at ${formatTimestamp(endAt)})`
  }
  return null
}

/** Build prod Retool warning copy for Questline account/template guard fields. */
export function questlineGuardHint(row: FeatureRow | undefined, restrictions: readonly string[]): string | null {
  const messages: string[] = []
  if (boolValue(row?.opt_in_required ?? row?.optInRequired)) {
    messages.push('Opt-in required: prod limits assignment to internal accounts.')
  }
  const blockedRestrictions = restrictions.filter(
    (restriction) => restriction === 'no_game' || restriction === 'no_purchase',
  )
  if (blockedRestrictions.length > 0) {
    messages.push(`Restricted: ${blockedRestrictions.join(', ')}`)
  }
  return messages.length > 0 ? messages.join(' ') : null
}

/** Return UUID template code when the picker row carries a prod code. */
function templateUuid(row: FeatureRow | undefined): string | null {
  const code = readStringOrNumber(row?.code)
  return UUID_PATTERN.test(code) ? code : null
}

/** Parse Retool timestamp values into epoch milliseconds. */
function timestampValue(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  const text = readStringOrNumber(value)
  if (text.length === 0) return null
  const timestamp = Date.parse(text)
  return Number.isNaN(timestamp) ? null : timestamp
}

/** Coerce Retool boolean values without accepting arbitrary truthy strings. */
function boolValue(value: unknown): boolean {
  return readBoolean(value)
}

/** Format blocker timestamps using the same UTC wire shape the component emits. */
function formatTimestamp(timestamp: number): string {
  return new Date(timestamp).toISOString()
}
