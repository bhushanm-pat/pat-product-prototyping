import { DEFAULT_THEME } from '@/app/data/wheel-themes/playfameThemes'
import { DEFAULT_WHEEL_CONFIG, type WheelThemeConfig } from '@/app/data/wheel-themes/shared'

/**
 * Placeholder config for externally loaded Figma wheel themes.
 *
 * Figma wheel rendering reads the uploaded theme bundle directly; this preserves
 * the legacy PlayFame fallback palette for callers that still inspect theme data.
 */
export const FIGMA_WHEEL_THEME: WheelThemeConfig = {
  code: 'figma_wheel',
  name: 'Figma Wheel',
  wheelTheme: DEFAULT_THEME.wheelTheme,
  wheelConfig: DEFAULT_WHEEL_CONFIG,
  adaptiveWheel: true,
}
