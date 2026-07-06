/**
 * Public wheel theme entry point.
 *
 * Existing imports and test mocks should continue to target this module.
 */
import { WHEEL_THEMES as LEGACY_WHEEL_THEMES } from '@/app/data/wheel-themes/registry'

export type { WheelThemeConfig } from '@/app/data/wheel-themes/shared'
export {
  DEFAULT_THEME,
  LOYALTY_WHEEL_THEME_CONFIG,
  PLAYFAME_BIRTHDAY_THEME,
} from '@/app/data/wheel-themes/playfameThemes'
export { FIGMA_WHEEL_THEME } from '@/app/data/wheel-themes/figmaTheme'
export { getAvailableThemeCodes, getWheelTheme } from '@/app/data/wheel-themes/registry'

/**
 * All available wheel themes (legacy — PlayFame default)
 * @deprecated Use {@link getWheelTheme} with brand parameter instead
 */
export const WHEEL_THEMES = LEGACY_WHEEL_THEMES
