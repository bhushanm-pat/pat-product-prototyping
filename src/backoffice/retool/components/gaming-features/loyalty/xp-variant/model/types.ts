// XP Variant domain types — mirrors prod admin-DTO byte-for-byte.
// See docs/reports/xp-variant-schema.md and the source references in
// docs/reports/subagent-contract-2026-04-22.md.
//
// Prod `SaveXpVariantPayload` is `{ variant: XpVariantEntity }`. The entity
// carries an `id` (present only on update) and a `code` (uuid assigned by the
// backend on create — carry it through for edits).

import { bool, defineDto, nullableString, requiredString } from '@/backoffice/retool/shared/dto'

/** Save payload wrapper — matches POST /v1/admin/variant/save + /update. */
export interface SaveXpVariantPayload {
  variant: XpVariantEntity
}

/** Entity body — load response + save payload body. */
export interface XpVariantEntity {
  /** Numeric primary key. Present on update, absent on create. */
  id: number | null
  /** UUID assigned by the backend on create. Carried through for edits. */
  code: string | null
  /** snake_case lowercase identifier. */
  name: string
  /** Human-readable display label. */
  displayName: string
  /** Short uppercase abbreviation shown in chips/badges. */
  abbreviation: string
  active: boolean
  iconUrlSm: string | null
  iconUrlLg: string | null
  /** Integer day count; 0 means no expiry, null means not filled yet. */
  xpExpirationDays: number | null
  /** Optional tag list (only when brand has LoyaltyTaggingEnabled). */
  tags: string[]
}

const variantDto = defineDto<XpVariantEntity>({
  fields: {
    // Strict-number-only — preserve hand-rolled semantics (numeric strings
    // like `'7'` must NOT auto-parse). Tests assert `id: 'seven'` → null and
    // `xpExpirationDays: '365'` → null.
    id: {
      kind: 'custom',
      camel: 'id',
      snake: 'id',
      empty: null,
      coerce: (raw) => (typeof raw === 'number' ? raw : null),
    },
    code: nullableString('code'),
    name: requiredString('name'),
    displayName: requiredString('displayName'),
    abbreviation: requiredString('abbreviation'),
    // Create-mode default true; loaded payloads missing/non-boolean fall to
    // false (mirror of original `r.active === true`).
    active: bool('active', undefined, { empty: true, loadDefault: false }),
    iconUrlSm: nullableString('iconUrlSm'),
    iconUrlLg: nullableString('iconUrlLg'),
    xpExpirationDays: {
      kind: 'custom',
      camel: 'xpExpirationDays',
      snake: 'xp_expiration_days',
      empty: null,
      coerce: (raw) => (typeof raw === 'number' ? raw : null),
    },
    tags: {
      kind: 'array',
      camel: 'tags',
      snake: 'tags',
      empty: [],
      coerceElement: (raw) => (typeof raw === 'string' ? raw : null),
    },
  },
})

/** Default value used when the editor opens in create mode. */
export const EMPTY_XP_VARIANT: XpVariantEntity = variantDto.Empty

/**
 * Coerce a raw `xpVariantsGet` response into a strict-typed XpVariantEntity.
 * Returns null when the input isn't a plausible entity (e.g. `{}` in create
 * mode) so the editor can fall back to "new" mode defaults.
 */
export function coerceLoadedVariant(raw: unknown): XpVariantEntity | null {
  return variantDto.coerce(raw)
}
