/**
 * DTO types for the Random Reward Theme editor.
 *
 * Mirrors the prod admin API byte-for-byte — see
 * `docs/reports/random-reward-theme-schema.md` + migration 0039 for the
 * deviation ledger. A theme has two branches:
 *
 *   - **Figma wheel** (`miniGameTypeFeatureKey: 'figma_wheel'`) — a
 *     structured `figmaWheelInfo` block with 13 image URL slots plus a
 *     free-form `figmaWheelThemeJson` text field holding the Figma-exported
 *     wheel config.
 *   - **Mystery chest** (`miniGameTypeFeatureKey: 'mystery_chest'`) — a
 *     single opaque JSON blob stored in the `details_json` jsonb column.
 *     The editor exposes it as raw text; `buildSavePayload` validates and
 *     compacts it so the emitted wire body matches the flat shape production
 *     Retool V2 sends. Demo OpenAPI Edge Functions forward that payload to
 *     Supabase RPCs as scaffolding only.
 *
 *   - **Wheel v1** (`miniGameTypeFeatureKey: 'mini_game_wheel_v1'`) — prod
 *     reserves this feature-key for platform control and hides the
 *     configurator. The editor shows a banner and blocks save.
 *
 * JSON text is round-tripped as a string through the form so users can type
 * invalid JSON without losing their edits mid-paste. Validation surfaces
 * parse failures inline; save is blocked while invalid.
 */

import { defineDto, nullableNumber, nullableString, requiredString } from '@/backoffice/retool/shared/dto'
import { tryParseJson } from '@/backoffice/retool/shared/json'
import { coerceJsonb, isRecord, readString } from '@/backoffice/retool/shared/retool'

/** 13 image slots + the free-form theme JSON — matches prod figma-wheel form. */
export interface FigmaWheelInfo {
  figmaWheelThemeJson: string
  figmaWheelBackgroundImage: string | null
  figmaWheelWheelBgImage: string | null
  figmaWheelWheelTop1Image: string | null
  figmaWheelWheelTop2Image: string | null
  figmaWheelPointerImage: string | null
  figmaWheelHeaderActiveImage: string | null
  figmaWheelHeaderSuccessImage: string | null
  figmaWheelHeaderFailImage: string | null
  figmaWheelButtonSpinDefaultImage: string | null
  figmaWheelButtonSpinSpinningImage: string | null
  figmaWheelPurchaseIconImage: string | null
  figmaWheelGcIconImage: string | null
  figmaWheelScIconImage: string | null
}

/** Keys for the Figma-wheel image URL slots; excludes the JSON config field. */
export type FigmaWheelImageKey = Exclude<keyof FigmaWheelInfo, 'figmaWheelThemeJson'>

/**
 * In-memory shape of a theme as the editor holds it.
 *
 * `detailsJson` is the pretty-printed source text the user edits in the
 * Configuration tab. Empty string ≡ "no details" and serializes to `null`.
 * `figmaWheelInfo` is usually populated for the figma-wheel branch, but
 * production stores it independently from `detailsJson`, and existing rows may
 * carry both.
 */
export interface RandomRewardTheme {
  id: number | null
  code: string | null
  name: string
  featureKey: string
  miniGameTypeFeatureKey: string
  figmaWheelInfo: FigmaWheelInfo | null
  detailsJson: string
}

/**
 * Flat wire body for `POST /v1/admin/random_reward/reward_theme/create`.
 * Mirrors `functions.rsx:165` (CreateRandomRewardThemeV2). `figmaWheelInfo`
 * and `detailsJson` are independent production fields.
 */
export interface RandomRewardThemeCreateBody {
  miniGameTypeFeatureKey: string
  code: string
  featureKey: string
  name: string
  figmaWheelInfo: FigmaWheelInfo | null
  detailsJson: string | null
}

/**
 * Flat wire body for `POST /v1/admin/random_reward/reward_theme/update`.
 * Mirrors `functions.rsx:211` (UpdateRandomRewardThemeV2).
 */
export interface RandomRewardThemeUpdateBody {
  randomRewardThemeId: number
  featureKey: string
  name: string
  figmaWheelInfo: FigmaWheelInfo | null
  detailsJson: string | null
}

/** Mini-game catalog row. */
export interface MiniGameType {
  featureKey: string
  name: string
  usesFigmaWheel: boolean
}

/** Mini-game-theme catalog row (one per existing theme for a mini-game). */
export interface MiniGameThemeRef {
  code: string
  name: string
  miniGameTypeFeatureKey: string
}

/** Feature key for which the theme configurator is intentionally hidden. */
export const HIDDEN_MINI_GAME_FEATURE_KEY = 'mini_game_wheel_v1'

/**
 * Tab keys for the editor's top-nav. The three tabs are:
 *
 *   - `general`       — name, feature key, mini-game type, clone-from
 *                       affordance (mystery-chest branch only).
 *   - `images`        — figma-wheel: 13 fixed image slots. Mystery chest
 *                       has no separate image fields and renders an
 *                       informational empty state.
 *   - `configuration` — figma-wheel: theme JSON textarea. Mystery chest:
 *                       the opaque details JSON textarea.
 */
export type TabKey = 'general' | 'images' | 'configuration'

/** Theme editor tab keys in the order shown in the tab bar. */
export const TAB_KEYS: readonly TabKey[] = ['general', 'images', 'configuration']

/** Display labels for each theme editor tab key. */
export const TAB_LABELS: Readonly<Record<TabKey, string>> = {
  general: 'General',
  images: 'Images',
  configuration: 'Configuration',
}

/** Ordered list of the 13 Figma-wheel image slots — one input per slot. */
export const FIGMA_WHEEL_IMAGE_FIELDS: readonly {
  key: FigmaWheelImageKey
  label: string
  testId: string
}[] = [
  {
    key: 'figmaWheelBackgroundImage',
    label: 'Background',
    testId: 'figma-wheel-background-image',
  },
  {
    key: 'figmaWheelWheelBgImage',
    label: 'Wheel background',
    testId: 'figma-wheel-wheel-bg-image',
  },
  {
    key: 'figmaWheelWheelTop1Image',
    label: 'Wheel top 1',
    testId: 'figma-wheel-wheel-top1-image',
  },
  {
    key: 'figmaWheelWheelTop2Image',
    label: 'Wheel top 2',
    testId: 'figma-wheel-wheel-top2-image',
  },
  {
    key: 'figmaWheelPointerImage',
    label: 'Pointer',
    testId: 'figma-wheel-pointer-image',
  },
  {
    key: 'figmaWheelHeaderActiveImage',
    label: 'Header — active',
    testId: 'figma-wheel-header-active-image',
  },
  {
    key: 'figmaWheelHeaderSuccessImage',
    label: 'Header — success',
    testId: 'figma-wheel-header-success-image',
  },
  {
    key: 'figmaWheelHeaderFailImage',
    label: 'Header — fail',
    testId: 'figma-wheel-header-fail-image',
  },
  {
    key: 'figmaWheelButtonSpinDefaultImage',
    label: 'Spin button — default',
    testId: 'figma-wheel-btn-spin-default-image',
  },
  {
    key: 'figmaWheelButtonSpinSpinningImage',
    label: 'Spin button — spinning',
    testId: 'figma-wheel-btn-spin-spinning-image',
  },
  {
    key: 'figmaWheelPurchaseIconImage',
    label: 'Purchase icon',
    testId: 'figma-wheel-purchase-icon-image',
  },
  {
    key: 'figmaWheelGcIconImage',
    label: 'GC icon',
    testId: 'figma-wheel-gc-icon-image',
  },
  {
    key: 'figmaWheelScIconImage',
    label: 'SC icon',
    testId: 'figma-wheel-sc-icon-image',
  },
] as const

/** Empty figma-wheel object used when the user first picks the wheel branch. */
export const EMPTY_FIGMA_WHEEL: FigmaWheelInfo = {
  figmaWheelThemeJson: '',
  figmaWheelBackgroundImage: null,
  figmaWheelWheelBgImage: null,
  figmaWheelWheelTop1Image: null,
  figmaWheelWheelTop2Image: null,
  figmaWheelPointerImage: null,
  figmaWheelHeaderActiveImage: null,
  figmaWheelHeaderSuccessImage: null,
  figmaWheelHeaderFailImage: null,
  figmaWheelButtonSpinDefaultImage: null,
  figmaWheelButtonSpinSpinningImage: null,
  figmaWheelPurchaseIconImage: null,
  figmaWheelGcIconImage: null,
  figmaWheelScIconImage: null,
}

/**
 * Normalise a loaded `detailsJson` value into the pretty-printed JSON text
 * the Configuration tab displays. The DB column is jsonb, so Retool may
 * deliver it already-parsed or as a raw string depending on the query
 * transformer. Empty / null / non-object values collapse to empty string,
 * which `buildSavePayload` serializes back to `null`.
 */
export function coerceLoadedDetailsJson(raw: unknown): string {
  const parsed = coerceJsonb(raw)
  if (parsed === null || parsed === undefined) return ''
  if (!isRecord(parsed)) return ''
  if (Object.keys(parsed).length === 0) return ''
  return JSON.stringify(parsed, null, 2)
}

/** Parse a loaded `figmaWheelInfo` object into the editor shape. Used as the
 *  `coerce` for the theme DTO's nested-object field. */
export function coerceFigmaWheel(raw: unknown): FigmaWheelInfo | null {
  const parsed = coerceJsonb(raw)
  if (!isRecord(parsed)) return null
  return figmaWheelDto.coerce(parsed)
}

const figmaWheelDto = defineDto<FigmaWheelInfo>({
  identity: null,
  fields: {
    figmaWheelThemeJson: requiredString('figmaWheelThemeJson'),
    figmaWheelBackgroundImage: nullableString('figmaWheelBackgroundImage'),
    figmaWheelWheelBgImage: nullableString('figmaWheelWheelBgImage'),
    figmaWheelWheelTop1Image: nullableString('figmaWheelWheelTop1Image'),
    figmaWheelWheelTop2Image: nullableString('figmaWheelWheelTop2Image'),
    figmaWheelPointerImage: nullableString('figmaWheelPointerImage'),
    figmaWheelHeaderActiveImage: nullableString('figmaWheelHeaderActiveImage'),
    figmaWheelHeaderSuccessImage: nullableString('figmaWheelHeaderSuccessImage'),
    figmaWheelHeaderFailImage: nullableString('figmaWheelHeaderFailImage'),
    figmaWheelButtonSpinDefaultImage: nullableString('figmaWheelButtonSpinDefaultImage'),
    figmaWheelButtonSpinSpinningImage: nullableString('figmaWheelButtonSpinSpinningImage'),
    figmaWheelPurchaseIconImage: nullableString('figmaWheelPurchaseIconImage'),
    figmaWheelGcIconImage: nullableString('figmaWheelGcIconImage'),
    figmaWheelScIconImage: nullableString('figmaWheelScIconImage'),
  },
})

const themeDto = defineDto<RandomRewardTheme>({
  // Theme payloads can arrive stringified — coerceJsonb handles either form.
  preprocess: coerceJsonb,
  // Identity matches the original "name OR featureKey present" rule
  // (`coerceLoadedTheme` returned null only when both were empty strings).
  identity: (parsed) => {
    const name = readString(parsed['name'])
    const featureKey = readString(parsed['featureKey'])
    return name.length > 0 || featureKey.length > 0
  },
  fields: {
    id: nullableNumber('id'),
    code: nullableString('code'),
    // Theme name / featureKey / miniGameTypeFeatureKey use empty-string
    // defaults (not null) — matches the original `readString` semantics.
    name: requiredString('name'),
    featureKey: requiredString('featureKey'),
    miniGameTypeFeatureKey: requiredString('miniGameTypeFeatureKey'),
    figmaWheelInfo: {
      kind: 'object',
      camel: 'figmaWheelInfo',
      snake: 'figma_wheel_info',
      empty: null,
      coerce: coerceFigmaWheel,
    },
    // detailsJson needs the parse + pretty-print transform — drop into
    // a custom field rather than extending defineDto with a dedicated kind.
    detailsJson: {
      kind: 'custom',
      camel: 'detailsJson',
      snake: 'details_json',
      empty: '',
      coerce: coerceLoadedDetailsJson,
    },
  },
})

/** Default form state for a brand-new theme (no mini-game yet picked). */
export const EMPTY_THEME: RandomRewardTheme = themeDto.Empty

/**
 * Coerce an unknown Retool-delivered object into a `RandomRewardTheme` or
 * null when the value isn't a real theme row.
 */
export function coerceLoadedTheme(raw: unknown): RandomRewardTheme | null {
  return themeDto.coerce(raw)
}

/**
 * Serialise the form state into the flat wire body prod V2 sends.
 * Create body mirrors `functions.rsx:165`; update body mirrors `:211`.
 *
 * `figmaWheelInfo` and `detailsJson` are independent prod fields. Production
 * create/update handlers set each field when present, and prod integration
 * tests cover a theme carrying both. `detailsJson` is sent as a compact JSON
 * string — prod `detailsJson` field is `optional string`.
 */
export function buildSavePayload(theme: RandomRewardTheme): RandomRewardThemeCreateBody | RandomRewardThemeUpdateBody {
  const detailsString = stringifyDetailsJsonOrNull(theme.detailsJson)
  const figmaWheelInfo = theme.figmaWheelInfo

  if (theme.id === null) {
    return {
      miniGameTypeFeatureKey: theme.miniGameTypeFeatureKey,
      code: theme.code?.trim() || generateThemeCode(),
      featureKey: theme.featureKey,
      name: theme.name,
      figmaWheelInfo,
      detailsJson: detailsString,
    }
  }

  return {
    randomRewardThemeId: theme.id,
    featureKey: theme.featureKey,
    name: theme.name,
    figmaWheelInfo,
    detailsJson: detailsString,
  }
}

/**
 * Generate the create-only theme code, mirroring prod Retool
 * `GameFeatures/functions.rsx` `CreateRandomRewardThemeV2` (`uuid.v4()`).
 */
function generateThemeCode(): string {
  return crypto.randomUUID()
}

/** Serialise a details-JSON textarea value back to a string or null. */
function stringifyDetailsJsonOrNull(text: string): string | null {
  const parsed = tryParseJson(text)
  if (!isRecord(parsed)) return null
  return JSON.stringify(parsed)
}
