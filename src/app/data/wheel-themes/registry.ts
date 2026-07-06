import type { BrandId } from '@/app/brands/_types'
import { DEFAULT_THEME, PLAYFAME_WHEEL_THEMES } from '@/app/data/wheel-themes/playfameThemes'
import { FIGMA_WHEEL_THEME } from '@/app/data/wheel-themes/figmaTheme'
import { MEGABONANZA_WHEEL_THEMES } from '@/app/data/wheel-themes/megaBonanzaThemes'
import type { WheelThemeConfig } from '@/app/data/wheel-themes/shared'

const PLAYFAME_THEME_REGISTRY: Record<string, WheelThemeConfig> = {
  ...PLAYFAME_WHEEL_THEMES,
  figma_wheel: FIGMA_WHEEL_THEME,
}

/** Brand-to-theme-registry map. */
const BRAND_THEME_REGISTRIES: Record<BrandId, Record<string, WheelThemeConfig>> = {
  playfame: PLAYFAME_THEME_REGISTRY,
  megabonanza: MEGABONANZA_WHEEL_THEMES,
  jackpota: MEGABONANZA_WHEEL_THEMES,
  spindoo: MEGABONANZA_WHEEL_THEMES,
  ace: MEGABONANZA_WHEEL_THEMES,
}

/** All available wheel themes (legacy — PlayFame default). */
export const WHEEL_THEMES: Record<string, WheelThemeConfig> = PLAYFAME_THEME_REGISTRY

/**
 * Get theme by code and brand, falling back to brand default
 *
 * @param themeCode - Theme identifier (e.g. 'default', 'loyalty_wheel')
 * @param brand - Brand identifier. Defaults to 'playfame' for backwards compat.
 * @returns Resolved theme config for the given brand
 */
export function getWheelTheme(themeCode?: string, brand: BrandId = 'playfame'): WheelThemeConfig {
  const registry = BRAND_THEME_REGISTRIES[brand]
  const defaultTheme = registry['default'] ?? DEFAULT_THEME
  if (!themeCode) return defaultTheme
  return registry[themeCode] ?? defaultTheme
}

/**
 * Get list of available theme codes for a brand
 *
 * @param brand - Brand identifier
 * @returns Array of theme code strings
 */
export function getAvailableThemeCodes(brand: BrandId = 'playfame'): string[] {
  const registry = BRAND_THEME_REGISTRIES[brand]
  return Object.keys(registry)
}
