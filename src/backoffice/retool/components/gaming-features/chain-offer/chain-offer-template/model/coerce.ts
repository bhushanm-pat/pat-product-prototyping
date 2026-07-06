// Coercion helpers for ChainOfferTemplate. Split out of types.ts so the type
// declarations stay under the file-size cap and the coerce logic stays
// focused — every helper here narrows an `unknown` from the Retool host into
// a typed shape the editor can rely on. Bugs in this file silently render
// blank inputs in the editor; tests live next to it (types.test.ts /
// validation.test.ts) and exercise every branch.

import { defineDto } from '@/backoffice/retool/shared/dto'
import { readBoolean, readNullableNumber, readNullableString, readString } from '@/backoffice/retool/shared/retool'
import { type ChainOfferTemplate } from './types'
import { coerceItem } from './itemCoerce'
import {
  coerceDynamicFigmaTheme,
  coerceFigmaTheme,
  coerceMapTheme,
  coerceMapType,
  coercePlacement,
} from './templateVisualCoerce'

const DEFAULT_EXPIRATION_DURATION_MS = 168 * 3_600_000

/**
 * Mirrors prod admin DTO `CreateOfferChainTemplate` /
 * `UpdateOfferChainTemplate` body
 * (`monetisation/repos/repos/retool/remote-admin/apps/admin/GameFeatures/functions.rsx`
 * `CreateChainOfferTemplate` / `UpdateChainOfferTemplate` request bodies)
 * and the GET projection
 * (`offer_chain.get_offer_chain_template_json`). The polymorphic
 * `mapType.params` bag, per-item PURCHASE/FREE normalisation, and figma
 * configJson stringify behaviour live in focused sibling coercer modules —
 * `defineDto` invokes them via `kind: 'custom'` field specs.
 */
const templateDto = defineDto<ChainOfferTemplate>({
  // Prod GET response always returns `id` (BIGINT) and `code` (UUID); a
  // missing-both row is the canonical signal for "new" mode.
  identity: (parsed) => typeof parsed['id'] === 'number' || typeof parsed['code'] === 'string',
  fields: {
    id: {
      kind: 'custom',
      camel: 'id',
      snake: 'id',
      empty: null,
      coerce: (raw) => (typeof raw === 'number' ? raw : null),
    },
    code: {
      kind: 'custom',
      camel: 'code',
      snake: 'code',
      empty: null,
      coerce: (raw) => readNullableString(raw),
    },
    name: {
      kind: 'custom',
      camel: 'name',
      snake: 'name',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    displayName: {
      kind: 'custom',
      camel: 'displayName',
      snake: 'display_name',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    displayNameShort: {
      kind: 'custom',
      camel: 'displayNameShort',
      snake: 'display_name_short',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    displayTagline: {
      kind: 'custom',
      camel: 'displayTagline',
      snake: 'display_tagline',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    displayDescription: {
      kind: 'custom',
      camel: 'displayDescription',
      snake: 'display_description',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    displayDescriptionShort: {
      kind: 'custom',
      camel: 'displayDescriptionShort',
      snake: 'display_description_short',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    isActive: {
      kind: 'custom',
      camel: 'isActive',
      snake: 'is_active',
      empty: false,
      coerce: (raw) => readBoolean(raw),
    },
    isTimeLimited: {
      kind: 'custom',
      camel: 'isTimeLimited',
      snake: 'is_time_limited',
      empty: false,
      coerce: (raw) => readBoolean(raw),
    },
    isHidden: {
      kind: 'custom',
      camel: 'isHidden',
      snake: 'is_hidden',
      empty: false,
      coerce: (raw) => readBoolean(raw),
    },
    isTest: {
      kind: 'custom',
      camel: 'isTest',
      snake: 'is_test',
      empty: false,
      coerce: (raw) => readBoolean(raw),
    },
    iconSmall: {
      kind: 'custom',
      camel: 'iconSmall',
      snake: 'icon_small',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    iconLarge: {
      kind: 'custom',
      camel: 'iconLarge',
      snake: 'icon_large',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    iconInbox: {
      kind: 'custom',
      camel: 'iconInbox',
      snake: 'icon_inbox',
      empty: null,
      coerce: (raw) => readNullableString(raw),
    },
    arrowImgUrl: {
      kind: 'custom',
      camel: 'arrowImgUrl',
      snake: 'arrow_img_url',
      empty: null,
      coerce: (raw) => readNullableString(raw),
    },
    termUrl: {
      kind: 'custom',
      camel: 'termUrl',
      snake: 'term_url',
      empty: null,
      coerce: (raw) => readNullableString(raw),
    },
    availableFrom: {
      kind: 'custom',
      camel: 'availableFrom',
      snake: 'available_from',
      empty: null,
      coerce: (raw) => readNullableString(raw),
    },
    availableTo: {
      kind: 'custom',
      camel: 'availableTo',
      snake: 'available_to',
      empty: null,
      coerce: (raw) => readNullableString(raw),
    },
    expirationDurationMs: {
      kind: 'custom',
      camel: 'expirationDurationMs',
      snake: 'expiration_duration_ms',
      empty: DEFAULT_EXPIRATION_DURATION_MS,
      // Prod parity: only finite numbers round-trip; Infinity / NaN /
      // strings collapse back to the 168h default.
      coerce: (raw) => (typeof raw === 'number' && Number.isFinite(raw) ? raw : DEFAULT_EXPIRATION_DURATION_MS),
    },
    placements: {
      kind: 'array',
      camel: 'placements',
      snake: 'placements',
      empty: [],
      coerceElement: (raw) => coercePlacement(raw),
    },
    mapType: {
      // Non-nullable shape `{ code; params: ... | null }` — use `kind: 'custom'`
      // because ObjectFieldSpec only supports nullable shapes.
      kind: 'custom',
      camel: 'mapType',
      snake: 'map_type',
      empty: { code: '', params: null },
      coerce: (raw) => coerceMapType(raw),
    },
    mapTheme: {
      kind: 'object',
      camel: 'mapTheme',
      snake: 'map_theme',
      empty: null,
      coerce: (raw) => coerceMapTheme(raw),
    },
    items: {
      kind: 'array',
      camel: 'items',
      snake: 'items',
      empty: [],
      coerceElement: (raw) => coerceItem(raw),
    },
    rewardOfferOnly: {
      kind: 'custom',
      camel: 'rewardOfferOnly',
      snake: 'reward_offer_only',
      empty: false,
      coerce: (raw) => readBoolean(raw),
    },
    figmaTheme: {
      kind: 'object',
      camel: 'figmaTheme',
      snake: 'figma_theme',
      empty: null,
      coerce: (raw) => coerceFigmaTheme(raw),
    },
    dynamicFigmaThemeId: {
      kind: 'custom',
      camel: 'dynamicFigmaThemeId',
      snake: 'dynamic_figma_theme_id',
      empty: null,
      coerce: (raw) => readNullableNumber(raw),
    },
    dynamicFigmaTheme: {
      kind: 'object',
      camel: 'dynamicFigmaTheme',
      snake: 'dynamic_figma_theme',
      empty: null,
      coerce: (raw) => coerceDynamicFigmaTheme(raw),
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

/**
 * Coerce a raw `chainOfferTemplatesGet` response into a strict-typed template.
 * Returns null when the input isn't a plausible template so the editor can
 * fall back to "new" mode.
 */
export function coerceLoadedTemplate(raw: unknown): ChainOfferTemplate | null {
  return templateDto.coerce(raw)
}
