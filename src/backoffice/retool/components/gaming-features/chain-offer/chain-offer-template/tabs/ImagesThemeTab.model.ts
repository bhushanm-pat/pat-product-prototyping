import { isParseableJson } from '@/backoffice/retool/shared/json'
import type {
  FigmaTheme,
  MapTypeParams,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'

const EMPTY_FIGMA_THEME: FigmaTheme = {
  configJson: null,
  backgroundImage: null,
  headerImages: { active: null, success: null, fail: null },
}

/** Pick the section subtitle copy that fits the active feature_key. */
export function subtitleForFeatureKey(featureKey: string): string {
  if (featureKey === 'dynamic_figma') {
    return 'Pick a Dynamic Figma theme. Theme images and positions JSON live on the theme record itself.'
  }
  if (featureKey === 'figma') {
    return 'Provide background and header artwork plus a Positions JSON export from Figma.'
  }
  return 'Provide any optional artwork.'
}

/** Returns true when no map-type params are set, so the field can be nulled. */
export function isMapTypeParamsEmpty(params: MapTypeParams): boolean {
  return params.mapListHeader === undefined && params.mapListItemBackgrounds === undefined
}

/** Merge a Figma-theme partial and return null when every field is empty. */
export function mergeFigmaThemePatch(theme: FigmaTheme | null, patch: Partial<FigmaTheme>): FigmaTheme | null {
  const next: FigmaTheme = { ...(theme ?? EMPTY_FIGMA_THEME), ...patch }
  return isFigmaThemeEmpty(next) ? null : next
}

/** Returns true when every Figma-theme field is null/empty. */
export function isFigmaThemeEmpty(theme: FigmaTheme): boolean {
  return (
    theme.configJson === null &&
    theme.backgroundImage === null &&
    theme.headerImages.active === null &&
    theme.headerImages.success === null &&
    theme.headerImages.fail === null
  )
}

/**
 * Per-keystroke JSON-syntax check for the Positions JSON textarea. Mirrors
 * prod ChainOffersTemplatesContainer.rsx customValidation copy.
 */
export function liveFigmaJsonError(raw: string): string | undefined {
  if (raw.trim().length === 0) return undefined
  return isParseableJson(raw) ? undefined : 'Invalid JSON syntax. Please check your input.'
}
