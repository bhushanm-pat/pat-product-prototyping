/**
 * Loyalty System — coerce helpers for the loaded-state DTO.
 *
 * Extracted from `./types.ts` (which kept growing past `max-lines`). All
 * shape definitions and EMPTY_* constants stay in `./types.ts`; the
 * coerce machinery lives here. `./types.ts` re-exports everything below
 * via `export * from './coerce'` so existing import paths continue to
 * work.
 *
 * Coerce semantics mirror prod retool's load-side rename
 * (`eventTriggers` → `events`, `editLoyaltySystem.js:22`) and admin DTO
 * field defaults — see `./types.ts` doc-block for the full prod source
 * audit trail.
 */

import {
  bool as booleanField,
  defineDto,
  nullableNumber as nullableNumberField,
  nullableString as nullableStringField,
  requiredString as requiredStringField,
} from '@/backoffice/retool/shared/dto'
import { asStringArray as readStringArray } from '@/backoffice/retool/shared/list'
import {
  isRecord,
  readBoolean,
  readNullableBoolean,
  readNullableNumber as nullableNum,
  readNullableString as nullableStr,
  readNumber as num,
  readOneOf,
  readString as str,
} from '@/backoffice/retool/shared/retool'
import {
  EMPTY_BENEFIT,
  EMPTY_EVENT,
  EMPTY_LEVEL,
  EMPTY_PLACEMENT,
  EMPTY_RTP,
  EMPTY_ENCOURAGEMENT,
  LOYALTY_BENEFIT_TYPES,
  LOYALTY_EVENT_TYPES,
  type LoyaltyBenefitType,
  type LoyaltyEvent,
  type LoyaltyEventType,
  type LoyaltyLevel,
  type LoyaltyLevelBenefit,
  type LoyaltyLevelScope,
  type LoyaltyLevelType,
  type LoyaltyPlacement,
  type LoyaltyRtp,
  type LoyaltySystem,
  type ProgressEncouragement,
} from './types'

/** Generic object map used by the loaded-state coerce helpers. */
type UnknownObj = Record<string, unknown>

/** Coerce `v` to a boolean with a fallback for non-booleans. */
function bool(v: unknown, fallback = false): boolean {
  return readBoolean(v, fallback)
}

/** Coerce `v` to a boolean or null when the value is not a boolean. */
function nullableBool(v: unknown): boolean | null {
  return readNullableBoolean(v)
}

/** Coerce `v` to an array; returns `[]` when not an array. */
function arr(v: unknown): unknown[] {
  return Array.isArray(v) ? v : []
}

/** Narrow `v` to a known `LoyaltyLevelType`, defaulting to `'numbered'`. */
function coerceLevelType(v: unknown): LoyaltyLevelType {
  return v === 'named' || v === 'time_boxed' ? v : 'numbered'
}

/** Narrow `v` to a known `LoyaltyEventType`, defaulting to `'purchase_trigger'`. */
function coerceEventType(v: unknown): LoyaltyEventType {
  return readOneOf(v, LOYALTY_EVENT_TYPES, 'purchase_trigger')
}

/** Narrow `v` to a known `LoyaltyBenefitType`, defaulting to `'PRESENCE'`. */
function coerceBenefitType(v: unknown): LoyaltyBenefitType {
  return readOneOf(v, LOYALTY_BENEFIT_TYPES, 'PRESENCE')
}

/** Filter an unknown array down to its string entries. */
function coerceStringArray(v: unknown): string[] {
  return [...readStringArray(v)]
}

/** Normalise one benefit row. */
export function coerceBenefit(raw: unknown): LoyaltyLevelBenefit {
  if (!isRecord(raw)) return { ...EMPTY_BENEFIT }
  return {
    label: str(raw.label),
    type: coerceBenefitType(raw.type),
    value: nullableNum(raw.value),
    iconUrl: nullableStr(raw.iconUrl),
  }
}

/** Resolve `scope` from both the modern `scope` field and the legacy `private` flag. */
function coerceScope(raw: UnknownObj): LoyaltyLevelScope {
  if (raw.scope === 'private') return 'private'
  if (raw.scope === 'public') return 'public'
  return readBoolean(raw.private) ? 'private' : 'public'
}

/** Normalise a loaded level — accepts every prod column + legacy field aliases. */
export function coerceLevel(raw: unknown, defaultLevelType: LoyaltyLevelType = 'numbered'): LoyaltyLevel {
  if (!isRecord(raw)) {
    return { ...EMPTY_LEVEL, type: defaultLevelType }
  }
  const scope = coerceScope(raw)
  return {
    id: nullableNum(raw.id),
    translationKey: nullableStr(raw.translationKey),
    internalName: str(raw.internalName),
    displayName: str(raw.displayName),
    displayNameShort: nullableStr(raw.displayNameShort),
    scope,
    private: scope === 'private',
    type: str(raw.type, `${defaultLevelType}_level`),
    subLevel: bool(raw.subLevel),
    rank: nullableNum(raw.rank),
    xpRequired: num(raw.xpRequired),
    xpMultiplier: num(raw.xpMultiplier, 1),
    xpAdvancement: nullableNum(raw.xpAdvancement),
    hasReward: nullableBool(raw.hasReward),
    levelRetentionDays: nullableNum(raw.levelRetentionDays),
    iconUrlSm: nullableStr(raw.iconUrlSm),
    iconUrlLg: nullableStr(raw.iconUrlLg),
    levelUpIconUrl: nullableStr(raw.levelUpIconUrl),
    levelUpTitle: nullableStr(raw.levelUpTitle),
    secondaryIconUrl: nullableStr(raw.secondaryIconUrl),
    colorText: nullableStr(raw.colorText),
    frontendBuilderId: nullableStr(raw.frontendBuilderId),
    benefits: arr(raw.benefits).map(coerceBenefit),
  }
}

/** Normalise a loaded event trigger. */
export function coerceEvent(raw: unknown): LoyaltyEvent {
  if (!isRecord(raw)) return { ...EMPTY_EVENT }
  return {
    name: str(raw.name),
    type: coerceEventType(raw.type),
    currency: str(raw.currency, 'USD'),
    xpPerBaseUnit: num(raw.xpPerBaseUnit),
    threshold: num(raw.threshold),
    gameCodes: coerceStringArray(raw.gameCodes),
    gameSuppliers: coerceStringArray(raw.gameSuppliers),
    gameTypes: coerceStringArray(raw.gameTypes),
  }
}

/** Normalise a loaded placement. */
export function coercePlacement(raw: unknown): LoyaltyPlacement {
  if (!isRecord(raw)) return { ...EMPTY_PLACEMENT }
  return {
    placementTemplateId: num(raw.placementTemplateId),
    theme: str(raw.theme, ''),
  }
}

/** Normalise a loaded rtp row. */
export function coerceRtp(raw: unknown): LoyaltyRtp {
  if (!isRecord(raw)) return { ...EMPTY_RTP }
  return {
    code: nullableStr(raw.code),
    currency: str(raw.currency, 'GC'),
    minRtp: nullableNum(raw.minRtp),
    maxRtp: nullableNum(raw.maxRtp),
    xpModifier: num(raw.xpModifier, 1),
    description: nullableStr(raw.description),
  }
}

/** Normalise a loaded encouragement (prod shape: progressThreshold + message). */
export function coerceEncouragement(raw: unknown): ProgressEncouragement {
  if (!isRecord(raw)) return { ...EMPTY_ENCOURAGEMENT }
  return {
    translationKey: nullableStr(raw.translationKey ?? raw.code),
    progressThreshold: num(raw.progressThreshold ?? raw.threshold),
    message: str(raw.message ?? raw.displayText),
  }
}

const systemDto = defineDto<LoyaltySystem>({
  // Strip the prod retool `{loyaltySystem: {...}}` envelope before identity
  // and field reads (see editLoyaltySystem.js:22 for the same unwrap on
  // prod's load path). When there's no envelope, pass the raw object
  // through unchanged.
  preprocess: (raw) => {
    if (!isRecord(raw)) return raw
    return isRecord(raw.loyaltySystem) ? raw.loyaltySystem : raw
  },
  // Identity: any of (name | code | id) makes the row a "real" loaded system.
  // An empty object (or one with only empty values) collapses to null
  // so the editor seeds create mode.
  identity: (parsed) => {
    if (Object.keys(parsed).length === 0) return false
    return typeof parsed['name'] === 'string' || typeof parsed['code'] === 'string' || typeof parsed['id'] === 'number'
  },
  fields: {
    id: nullableNumberField('id'),
    code: nullableStringField('code'),
    name: requiredStringField('name'),
    description: nullableStringField('description'),
    detailsUrl: nullableStringField('detailsUrl'),
    active: booleanField('active'),
    testOnly: booleanField('testOnly'),
    locked: booleanField('locked'),
    type: {
      // Prod RPC emits both `type` and `levelType` keys; load-side picks the
      // first non-empty. Default to `numbered` on missing/unknown.
      kind: 'custom',
      camel: 'type',
      snake: 'level_type',
      empty: 'named',
      loadDefault: 'numbered',
      coerce: (raw, parent) => coerceLevelType(raw !== undefined ? raw : parent['levelType']),
    },
    xpExpirationDays: nullableNumberField('xpExpirationDays'),
    giveXpGoals: booleanField('giveXpGoals'),
    xpFirstGoal: nullableNumberField('xpFirstGoal', undefined, {
      empty: 1,
      loadDefault: null,
    }),
    xpEveryNextGoal: nullableNumberField('xpEveryNextGoal', undefined, {
      empty: 0,
      loadDefault: null,
    }),
    popupReminderIntervalDays: nullableNumberField('popupReminderIntervalDays'),
    iconUrlSm: nullableStringField('iconUrlSm'),
    iconUrlLg: nullableStringField('iconUrlLg'),
    levelUpToastIconUrl: nullableStringField('levelUpToastIconUrl'),
    xpVariantId: {
      // Prod RPC emits `xpVariantId`; older payloads use `variantId` or a
      // nested `xpVariant.id`. Try each in turn; default 0.
      kind: 'custom',
      camel: 'xpVariantId',
      snake: 'xp_variant_id',
      empty: 0,
      coerce: (raw, parent) => {
        if (raw !== undefined) return num(raw)
        if (parent['variantId'] !== undefined) return num(parent['variantId'])
        const nested = parent['xpVariant']
        if (isRecord(nested)) return num(nested.id)
        return 0
      },
    },
    tags: {
      kind: 'array',
      camel: 'tags',
      snake: 'tags',
      empty: [],
      coerceElement: (raw) => (typeof raw === 'string' ? raw : null),
    },
    levels: {
      // Levels need the system's `levelType` to compute the per-level
      // `${type}_level` fallback (matches the legacy hand-roll's
      // `coerceLevel(l, systemLevelType)` call).
      kind: 'custom',
      camel: 'levels',
      snake: 'levels',
      empty: [],
      coerce: (raw, parent) => {
        const levelType = coerceLevelType(parent['type'] ?? parent['levelType'])
        return arr(raw).map((l) => coerceLevel(l, levelType))
      },
    },
    events: {
      // Prod load-side renames `eventTriggers` → `events`
      // (editLoyaltySystem.js:22). Read either; coerce per-element.
      kind: 'custom',
      camel: 'events',
      snake: 'events',
      empty: [],
      coerce: (raw, parent) => {
        const source = Array.isArray(raw) ? raw : arr(parent['eventTriggers'])
        return source.map(coerceEvent)
      },
    },
    placements: {
      kind: 'array',
      camel: 'placements',
      snake: 'placements',
      empty: [],
      coerceElement: (raw) => coercePlacement(raw),
    },
    loyaltySystemRtps: {
      kind: 'array',
      camel: 'loyaltySystemRtps',
      snake: 'loyalty_system_rtps',
      empty: [],
      coerceElement: (raw) => coerceRtp(raw),
    },
    progressEncouragements: {
      kind: 'array',
      camel: 'progressEncouragements',
      snake: 'progress_encouragements',
      empty: [],
      coerceElement: (raw) => coerceEncouragement(raw),
    },
  },
})

/**
 * Coerce the loaded system payload. Returns `null` when no meaningful
 * loaded object is present (create-mode).
 */
export function coerceLoadedSystem(raw: unknown): LoyaltySystem | null {
  return systemDto.coerce(raw)
}
