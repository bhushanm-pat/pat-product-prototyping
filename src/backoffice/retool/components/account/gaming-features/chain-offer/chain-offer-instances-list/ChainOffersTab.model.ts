import type { FeatureRow } from '@/backoffice/retool/components/account/gaming-features/common/types'
import { readFallbackField, readNullableBoolean } from '@/backoffice/retool/shared/retool'

/** Return prod AccountFeatures chain-offer assignment gating reason. */
export function getTemplateAssignDisabledReason(
  templateCode: string,
  template: FeatureRow | undefined,
  nowMs = Date.now(),
): string | null {
  if (templateCode.length === 0) return null
  if (template === undefined) {
    return 'Selected chain offer template is no longer available.'
  }
  if (readBoolean(template, 'is_active', 'isActive') === false) {
    return 'Template is inactive.'
  }
  if (
    readBoolean(template, 'is_test', 'isTest') === true &&
    readBoolean(template, 'is_account_internal', 'isAccountInternal') !== true
  ) {
    return 'Test template requires an internal account.'
  }
  if (readBoolean(template, 'is_time_limited', 'isTimeLimited') === true) {
    const availableFrom = readDateMs(template, 'available_from', 'availableFrom')
    const availableTo = readDateMs(template, 'available_to', 'availableTo')
    if (availableFrom !== null && nowMs < availableFrom) {
      return 'Template is not active yet.'
    }
    if (availableTo !== null && nowMs > availableTo) {
      return 'Template has expired.'
    }
  }
  return null
}

/** Read Retool SQL boolean fields across snake_case and camelCase rows. */
function readBoolean(row: FeatureRow, snakeKey: string, camelKey: string): boolean | null {
  const value = readFallbackField(row, snakeKey, camelKey)
  return readNullableBoolean(value)
}

/** Parse Retool SQL date fields across snake_case and camelCase rows. */
function readDateMs(row: FeatureRow, snakeKey: string, camelKey: string): number | null {
  const value = readFallbackField(row, snakeKey, camelKey)
  if (typeof value !== 'string' || value.length === 0) return null
  const ms = Date.parse(value)
  return Number.isFinite(ms) ? ms : null
}
