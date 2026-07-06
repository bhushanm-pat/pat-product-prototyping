// Jackpot Preference (jackpot.preferences) domain types — mirror the
// `T{Create,Update}JackpotPreferenceRequest` proto + the columns the prod
// retool form reads from `JackpotPreferenceByIdQuery`.
//
// Source-of-truth references (see docs/reports/jackpot-schema.md):
// * admin.proto T{Create,Update}JackpotPreferenceRequest — wire field set.
// * monetisation/repos/repos/retool/remote-admin/apps/admin/GameFeatures/
//   src/JackpotPreferencesContainer.rsx — UI form fields + customValidation.
// * monetisation/repos/repos/backend/crm/server/.../
//   RemoteAdminCreateOrUpdateJackpotPreferenceRequestHandler.java —
//   confirms server defaults: oldLogic=false on create, enabled=false on
//   create, brand list set on create only.

import { bool, defineDto, nullableNumber, nullableString, stringArray } from '@/backoffice/retool/shared/dto'
import { asBoolean, asNullableNumber, asNullableString } from '@/backoffice/retool/shared/list'
import { asRecord, readNullableOneOf } from '@/backoffice/retool/shared/retool'

/** Currency enum — preference is per-currency (GC vs SC tab). */
export type PreferenceCurrency = 'GC' | 'SC'

/** Allowed currency values per the prod retool currency tabs. */
export const PREFERENCE_CURRENCIES: readonly PreferenceCurrency[] = ['GC', 'SC']

/** Preference type — proto field 14/15 (optional string). */
export type PreferenceType = 'single' | 'progressive'

/** Allowed preference type values, per `CreatePreferenceType` Select Options. */
export const PREFERENCE_TYPES: readonly PreferenceType[] = ['single', 'progressive']

/** Display labels per `CreatePreferenceType` / `UpdatePreferenceType` Select Options. */
export const PREFERENCE_TYPE_LABELS: Readonly<Record<PreferenceType, string>> = {
  single: 'SINGLE',
  progressive: 'PROGRESSIVE',
}

/**
 * Editor-side preference value. Mirrors the proto + DB columns. Numeric
 * monetary fields stay as strings end-to-end (per CLAUDE.md amounts-are-
 * strings rule) to preserve trailing zeros on round-trip. Nullable prod
 * numeric fields stay nullable so blank Retool fields clear DB values.
 * Counts (`rank`) stay as numbers.
 */
export interface JackpotPreference {
  id: number | null
  currency: PreferenceCurrency
  type: PreferenceType | null
  title: string | null
  name: string | null
  rank: number | null
  optional: boolean
  enabled: boolean
  oldLogic: boolean
  chance: string | null
  minContribution: string | null
  maxContribution: string | null
  minMultiplier: string | null
  maxMultiplier: string | null
  gamePreviewTag: string | null
  promotionUrl: string | null
  tags: readonly string[]
  suppliers: readonly string[]
}

/**
 * Wire body for `POST /v1/admin/CreateJackpotPreferenceRequest`. Mirrors
 * proto `TCreateJackpotPreferenceRequest`. NO `id` (handler ignores).
 * `brands` is a single-element list of the active brand slug — the prod
 * retool serializes it as `[{{retoolContext.configVars.BRAND_NAME}}]`.
 * NO `enabled` (handler sets enabled=false on create per the legacy
 * RemoteAdminCreateOrUpdateJackpotPreferenceRequestHandler).
 * NO `tags` / `suppliers` (prod retool create form only sets these on
 * the update form per the RSX bindings).
 */
export interface JackpotPreferenceCreateBody {
  brands: readonly string[]
  currency: PreferenceCurrency
  optional: boolean
  chance: string | null
  minContribution: string | null
  maxContribution: string | null
  title: string | null
  minMultiplier: string | null
  maxMultiplier: string | null
  gamePreviewTag: string | null
  type: PreferenceType | null
  name: string | null
  rank: number | null
  promotionUrl: string | null
}

/**
 * Wire body for `POST /v1/admin/UpdateJackpotPreferenceRequest`. Adds
 * `id`, `enabled`, `tags`, `suppliers` on top of the create body.
 */
export interface JackpotPreferenceUpdateBody extends JackpotPreferenceCreateBody {
  id: number
  enabled: boolean
  tags: readonly string[]
  suppliers: readonly string[]
}

const preferenceDto = defineDto<JackpotPreference>({
  // JackpotPreference has no `code` column — identity is the numeric `id`.
  // The default identity (looks for `code`) would always reject loaded
  // rows, leaving the editor stuck in create mode.
  identity: (parsed) => {
    const id = parsed['id']
    const n = typeof id === 'number' ? id : typeof id === 'string' ? Number(id) : Number.NaN
    return Number.isFinite(n)
  },
  fields: {
    id: nullableNumber('id'),
    currency: {
      kind: 'custom',
      camel: 'currency',
      snake: 'currency',
      empty: 'GC',
      coerce: (raw) => (raw === 'SC' ? 'SC' : raw === 'GC' ? 'GC' : 'GC'),
    },
    type: {
      kind: 'custom',
      camel: 'type',
      snake: 'type',
      empty: 'single',
      coerce: (raw) => readNullableOneOf(raw, PREFERENCE_TYPES),
    },
    title: nullableString('title'),
    name: nullableString('name'),
    rank: nullableNumber('rank'),
    optional: bool('optional', undefined, { empty: true, loadDefault: false }),
    enabled: bool('enabled', undefined, { empty: false, loadDefault: true }),
    oldLogic: bool('oldLogic', undefined, { empty: false, loadDefault: true }),
    chance: nullableString('chance'),
    minContribution: nullableString('minContribution'),
    maxContribution: nullableString('maxContribution'),
    minMultiplier: nullableString('minMultiplier'),
    maxMultiplier: nullableString('maxMultiplier'),
    gamePreviewTag: nullableString('gamePreviewTag'),
    promotionUrl: nullableString('promotionUrl'),
    tags: stringArray('tags'),
    suppliers: stringArray('suppliers'),
  },
})

/**
 * Defaults used when the editor mounts in CREATE mode. `currency` is
 * overwritten by `useEditorState` from the parent screen's
 * `jackpotCurrency` Retool input so the editor lands on the active tab's
 * currency (matches prod's
 * `<CreatePreferenceCurrency value="{{ JackpotCurrency.value }}" disabled />`).
 */
export const EMPTY_PREFERENCE: JackpotPreference = preferenceDto.Empty

/**
 * Coerce a raw loaded preference (snake_case from `jackpot.preferences`
 * row) into a strict `JackpotPreference`. Returns `null` when the shape
 * is implausible.
 */
export function coerceLoadedPreference(raw: unknown): JackpotPreference | null {
  return preferenceDto.coerce(raw)
}

/**
 * Subset of an embedded tier row consumed by the editor's `enabled` guard
 * + chances table. Only the fields the React editor reads — full row
 * type lives in the JackpotPreferencesList for the list view.
 */
export interface EmbeddedTierRow {
  id: number
  inactive: boolean
  type: string | null
  chance: string | null
  contributionStake: string | null
  nextContributionStake: string | null
  seed: string | null
  title: string | null
  rank: number | null
}

/** Coerce a raw tier row from `uam.jackpot_templates` into EmbeddedTierRow. */
export function coerceEmbeddedTier(raw: unknown): EmbeddedTierRow | null {
  const r = asRecord(raw)
  const id = asNullableNumber(r['id'])
  if (id === null) return null
  return {
    id,
    inactive: asBoolean(r['inactive']),
    type: asNullableString(r['type']),
    chance: asNullableString(r['chance']),
    contributionStake: asNullableString(r['contribution_stake']),
    nextContributionStake: asNullableString(r['next_contribution_stake']),
    seed: asNullableString(r['seed']),
    title: asNullableString(r['title']),
    rank: asNullableNumber(r['rank']),
  }
}
