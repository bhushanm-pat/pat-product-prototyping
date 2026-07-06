// Jackpot Tier (uam.jackpot_templates) domain types — mirror prod admin
// wire shape for `T{Create,Update}JackpotTemplateRequest` (admin.proto) +
// the columns the prod retool form reads from `JackpotTemplateByIdQuery`.
//
// Source-of-truth references (see docs/reports/jackpot-schema.md):
// * admin.proto T{Create,Update}JackpotTemplateRequest — wire field set.
// * monetisation/repos/repos/retool/remote-admin/apps/admin/GameFeatures/
//   src/JackpotPreferencesContainer.rsx — UI form fields, validators, and
//   conditional rendering of community-distribution + must-drop blocks.
// * monetisation/repos/repos/retool/remote-admin/apps/admin/GameFeatures/
//   lib/{MustDropTransformer,transformer7}.js — must_drop_window unit
//   conversion, replaced by `helpers.ts` in this folder.
//
// Persistence note: numeric monetary fields (`seed`, `maxWinAmount`,
// `chance`, `contributionStake`, `nextContributionStake`) round-trip as
// BigDecimal — we keep them as strings end-to-end to preserve trailing
// zeros (per CLAUDE.md `docs/retool-bridge.md` § amounts-are-strings).

import {
  bool,
  defineDto,
  nullableNumber,
  nullableString,
  requiredNumber,
  requiredString,
} from '@/backoffice/retool/shared/dto'
import { readOneOf } from '@/backoffice/retool/shared/retool'

/** Distribution type enum — proto field 8 (required string). */
export type DistributionType = 'default' | 'community'

/**
 * Tier `type` enum — proto field 4/5 (optional string). Prod CREATE form
 * sends UPPERCASE values, EDIT form sends lowercase. The save RPC
 * normalises to lowercase before persisting (matches V1.201 CHECK).
 * Demo stores as lowercase canonical.
 */
export type TierType = 'mini' | 'minor' | 'major' | 'grand' | 'gold_mine' | 'my_stash' | 'default'

/** Allowed tier-type values, in display order. */
export const TIER_TYPES: readonly TierType[] = ['mini', 'minor', 'major', 'grand', 'gold_mine', 'my_stash', 'default']

/** Display labels per `JackpotPreferencesContainer.rsx` Select option labels. */
export const TIER_TYPE_LABELS: Readonly<Record<TierType, string>> = {
  mini: 'MINI',
  minor: 'MINOR',
  major: 'MAJOR',
  grand: 'GRAND',
  gold_mine: 'GOLD_MINE',
  my_stash: 'MY_STASH',
  default: 'DEFAULT',
}

/** Distribution type values per `CreateTemplate_DistributionType` Select. */
export const DISTRIBUTION_TYPES: readonly DistributionType[] = ['default', 'community']

/** Display labels per `CreateTemplate_DistributionType` Select option labels. */
export const DISTRIBUTION_TYPE_LABELS: Readonly<Record<DistributionType, string>> = {
  default: 'DEFAULT',
  community: 'COMMUNITY',
}

/** Must-drop unit, per `UpdateTemplateMustDropSelect`. */
export type MustDropUnit = 'Minutes' | 'Hours' | 'Days'

/** Allowed must-drop units, in `UpdateTemplateMustDropSelect` Option order. */
export const MUST_DROP_UNITS: readonly MustDropUnit[] = ['Minutes', 'Hours', 'Days']

/**
 * Editor-side tier value. Mirrors the proto + DB columns. `id` and `prefId`
 * are bigints (string-encoded for JSON safety in JS). Monetary numerics
 * stay as strings end-to-end.
 *
 * `mustDropEnabled` + `mustDropAmount` + `mustDropUnit` are editor-only
 * UX state derived from the wire field `mustDropWindow` (seconds). On
 * save, helpers.ts converts back to seconds (or null when disabled).
 */
export interface JackpotTier {
  id: number | null
  prefId: number
  code: string
  title: string | null
  inactive: boolean
  type: TierType
  seed: string
  rank: number | null
  distributionType: DistributionType
  communityPoolPercentage: string | null
  communityWinnerCount: number | null
  contributionWindow: number | null
  maxWinAmount: string | null
  /** UX state — true when `must_drop_window` is non-zero on load. */
  mustDropEnabled: boolean
  /** UX state — display amount in selected unit. */
  mustDropAmount: number
  /** UX state — selected unit. */
  mustDropUnit: MustDropUnit
}

/**
 * Wire body for `POST /v1/admin/CreateJackpotTemplateRequest`. Mirrors
 * prod admin `CreateJackpotTemplateRequest` byte-for-byte. NO `code` and
 * NO legacy `chance/contributionStake/nextContributionStake` keys. Prod
 * service generates `code` on create.
 */
export interface JackpotTierCreateBody {
  prefId: number
  title: string | null
  inactive: boolean
  type: TierType
  seed: string
  distributionType: DistributionType
  communityPoolPercentage: string | null
  communityWinnerCount: number | null
  contributionWindow: number | null
  maxWinAmount: string | null
  rank: number | null
}

/** Wire body for `POST /v1/admin/UpdateJackpotTemplateRequest`. */
export interface JackpotTierUpdateBody extends JackpotTierCreateBody {
  id: number
  code: string
  /** seconds; null when must_drop disabled or zero. */
  mustDropWindow: number | null
}

const tierDto = defineDto<JackpotTier>({
  fields: {
    id: nullableNumber('id'),
    prefId: requiredNumber('prefId'),
    code: requiredString('code'),
    title: nullableString('title'),
    inactive: bool('inactive'),
    type: {
      kind: 'custom',
      camel: 'type',
      snake: 'type',
      empty: 'mini',
      coerce: (raw) => {
        if (typeof raw !== 'string') return 'mini'
        return readOneOf(raw.toLowerCase(), TIER_TYPES, 'mini')
      },
    },
    seed: requiredString('seed'),
    rank: nullableNumber('rank'),
    distributionType: {
      kind: 'custom',
      camel: 'distributionType',
      snake: 'distribution_type',
      empty: 'default',
      coerce: (raw) => readOneOf(raw, DISTRIBUTION_TYPES, 'default'),
    },
    communityPoolPercentage: nullableString('communityPoolPercentage'),
    communityWinnerCount: nullableNumber('communityWinnerCount'),
    contributionWindow: nullableNumber('contributionWindow'),
    maxWinAmount: nullableString('maxWinAmount'),
    mustDropEnabled: bool('mustDropEnabled'),
    mustDropAmount: requiredNumber('mustDropAmount'),
    mustDropUnit: {
      kind: 'custom',
      camel: 'mustDropUnit',
      snake: 'must_drop_unit',
      empty: 'Hours',
      coerce: (raw) => readOneOf(raw, MUST_DROP_UNITS, 'Hours'),
    },
  },
})

/**
 * Defaults used when the editor mounts in CREATE mode.
 * `prefId` is overwritten by the editor's `useTierEntity` from the
 * `jackpotActivePreferenceId` Retool input.
 */
export const EMPTY_TIER: JackpotTier = tierDto.Empty

/**
 * Coerce a raw loaded tier (snake_case from `jackpot.templates` row) into
 * a strict `JackpotTier`. Reads `must_drop_window` (seconds) and the
 * derived `must_drop_enabled` column from the GET query (per prod
 * `JackpotTemplateByIdQuery.sql`); helpers.ts handles the unit conversion.
 *
 * Returns `null` when the shape is implausible so the editor falls back
 * to "new" mode without silently rendering a partial object.
 */
export function coerceLoadedTier(raw: unknown): JackpotTier | null {
  return tierDto.coerce(raw)
}
