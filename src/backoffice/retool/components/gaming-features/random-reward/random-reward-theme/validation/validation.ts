/**
 * Pure validation for `RandomRewardTheme`. Returns an inline-errors object
 * mirroring the form shape — each leaf is either a readable error string or
 * `null` when the value is acceptable. Rules ported from prod's
 * `RRValidateAndSaveMiniGameTheme.js` + Retool-form validators +
 * `RandomRewardsFigmaWheelFormJsonField` customValidation.
 */

import { tryParseJson } from '@/backoffice/retool/shared/json'
import { isRecord } from '@/backoffice/retool/shared/retool'
import { hasPresentMessages, isHttpOrHttpsUrl, requireHttpOrHttpsUrl } from '@/backoffice/retool/shared/validation'
import type {
  FigmaWheelInfo,
  MiniGameType,
  RandomRewardTheme,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/types'
import {
  FIGMA_WHEEL_IMAGE_FIELDS,
  HIDDEN_MINI_GAME_FEATURE_KEY,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/types'

const FEATURE_KEY_REGEX = /^[a-z][a-z0-9_-]*$/

/** True iff `s` looks like a plausible http(s) URL. */
export function isHttpUrl(s: string): boolean {
  return isHttpOrHttpsUrl(s)
}

/** Per-field errors for the `figmaWheelInfo` branch — 13 image slots + JSON. */
export interface FigmaWheelErrors {
  figmaWheelThemeJson: string | null
  images: Readonly<Record<string, string | null>>
}

/** Top-level errors produced by `validateTheme`. */
export interface ThemeErrors {
  name: string | null
  featureKey: string | null
  miniGameTypeFeatureKey: string | null
  branch: string | null
  detailsJson: string | null
  figmaWheel: FigmaWheelErrors | null
}

/** Validate a URL string; returns the error text or null when valid. */
function urlError(s: string | null | undefined): string | null {
  return (
    requireHttpOrHttpsUrl(s, {
      required: true,
      label: '',
      messages: {
        required: 'URL is required.',
        protocol: 'URL must start with http:// or https://.',
      },
    }) ?? null
  )
}

/**
 * Required top-level keys in the Figma-exported wheel theme JSON. Mirrors
 * prod `RandomRewardsFigmaWheelFormJsonField` customValidation exactly.
 */
export const FIGMA_WHEEL_REQUIRED_FIELDS = ['frameSize', 'buttonSpin', 'center'] as const

/**
 * Prod validator:
 *   REQUIRED_FIELDS.every(f =>
 *     try { return f in JSON.parse(value) } catch { return false }
 *   ) ? '' : 'Missing required fields in JSON: <missing list>'
 *
 * Returns `null` on success to match our Errors shape.
 */
export function validateFigmaWheelThemeJson(raw: string): string | null {
  if (raw.trim().length === 0) return 'Figma wheel JSON is required.'
  const parsed = tryParseJson(raw)
  if (parsed === undefined) return 'Figma wheel JSON is not valid JSON.'
  if (!isRecord(parsed)) {
    return 'Figma wheel JSON must be an object.'
  }
  const missing: string[] = []
  for (const required of FIGMA_WHEEL_REQUIRED_FIELDS) {
    if (!(required in parsed)) missing.push(required)
  }
  if (missing.length > 0) {
    return `Missing required fields in JSON: ${missing.join(', ')}.`
  }
  return null
}

/**
 * Validate the mystery-chest details blob. Prod Retool disables save when
 * the JSON textarea is empty; non-empty text must parse to a JSON object.
 */
export function validateDetailsJsonText(raw: string): string | null {
  if (raw.trim().length === 0) return 'Details JSON is required.'
  return validateOptionalDetailsJsonText(raw)
}

/** Validate an optional details blob when another prod config branch is active. */
function validateOptionalDetailsJsonText(raw: string): string | null {
  if (raw.trim().length === 0) return null
  const parsed = tryParseJson(raw)
  if (parsed === undefined) return 'Details JSON is not valid JSON.'
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return 'Details JSON must be an object.'
  }
  return null
}

/** Validate the Figma-wheel theme JSON + every image-slot URL. */
function validateFigmaWheel(f: FigmaWheelInfo): FigmaWheelErrors {
  const images: Record<string, string | null> = {}
  for (const field of FIGMA_WHEEL_IMAGE_FIELDS) {
    const value = f[field.key]
    images[field.key] = urlError(value)
  }
  return {
    figmaWheelThemeJson: validateFigmaWheelThemeJson(f.figmaWheelThemeJson),
    images,
  }
}

/** Validate the theme name (required + length cap). */
function validateName(name: string): string | null {
  const trimmed = name.trim()
  if (trimmed.length === 0) return 'Theme name is required.'
  if (trimmed.length > 128) return 'Theme name must be at most 128 characters.'
  return null
}

/** Validate the feature key (length + slug-style charset). */
function validateFeatureKey(key: string): string | null {
  if (key.length === 0) return 'Feature key is required.'
  if (key.length > 64) return 'Feature key must be at most 64 characters.'
  if (!FEATURE_KEY_REGEX.test(key)) {
    return 'Use lowercase letters, digits, underscores and dashes (must start with a letter).'
  }
  return null
}

/** Validate the mini-game type key (required + must exist in catalog). */
function validateMiniGameTypeKey(key: string, catalog: readonly MiniGameType[]): string | null {
  if (key.length === 0) return 'Mini-game is required.'
  const known = catalog.some((c) => c.featureKey === key)
  return known ? null : 'Mini-game not found in catalog.'
}

/** Validate a theme against its catalog. Returns a full error map. */
export function validateTheme(theme: RandomRewardTheme, miniGames: readonly MiniGameType[]): ThemeErrors {
  const selectedMiniGame = miniGames.find((miniGame) => miniGame.featureKey === theme.miniGameTypeFeatureKey)
  const usesFigmaWheel = selectedMiniGame?.usesFigmaWheel === true
  const requiresDetailsJson =
    selectedMiniGame !== undefined && !usesFigmaWheel && selectedMiniGame.featureKey !== HIDDEN_MINI_GAME_FEATURE_KEY
  return {
    name: validateName(theme.name),
    featureKey: validateFeatureKey(theme.featureKey),
    miniGameTypeFeatureKey: validateMiniGameTypeKey(theme.miniGameTypeFeatureKey, miniGames),
    branch: null,
    detailsJson: requiresDetailsJson
      ? validateDetailsJsonText(theme.detailsJson)
      : validateOptionalDetailsJsonText(theme.detailsJson),
    figmaWheel: !usesFigmaWheel || theme.figmaWheelInfo === null ? null : validateFigmaWheel(theme.figmaWheelInfo),
  }
}

/** True when any Figma-wheel field carries a validation error. */
function figmaWheelHasError(f: FigmaWheelErrors): boolean {
  return f.figmaWheelThemeJson !== null || hasPresentMessages(Object.values(f.images))
}

/** True when any field of the error map is non-null. */
export function hasThemeErrors(err: ThemeErrors): boolean {
  return (
    hasPresentMessages([err.name, err.featureKey, err.miniGameTypeFeatureKey, err.branch, err.detailsJson]) ||
    (err.figmaWheel !== null && figmaWheelHasError(err.figmaWheel))
  )
}
