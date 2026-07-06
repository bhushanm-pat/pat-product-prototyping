/**
 * URL Parameter Constants & Type Guards
 *
 * Validation arrays and type guard functions for URL parameter values.
 *
 * @module utils/urlParamConstants
 */

import type {
  BoAccountTabParam,
  BoCategoryParam,
  BoEditorParam,
  BoMapTypeParam,
  BoViewParam,
  BrandParam,
  DialogParam,
  FigmaThemeParam,
  LeftPanelTabParam,
  ProfileSectionParam,
  RightPanelTabParam,
  ViewportModeParam,
  WheelThemeParam,
} from './urlParamTypes'
import { BRAND_IDS } from '@/app/brands/_ids'
import { ACCOUNT_TARGET_SECTIONS } from '@/app/pages/NewProfilePage/lib/profileSections'
import { accountMainTabUrlParams } from '@/backoffice/config/accountNavigation'
import { BO_CATEGORY_URL_PARAMS } from '@/backoffice/config/boCategories'
import { gamingFeatureViewUrlParams } from '@/backoffice/config/gamingNavigation'
import { RIGHT_PANEL_TAB_IDS, isRightPanelTabId } from '@/utils/rightPanelTabs'

export { BRAND_IDS } from '@/app/brands/_ids'

/* -----------------------------------------------------------------------------
 * Validation Arrays
 * -------------------------------------------------------------------------- */

/** Valid left panel tab IDs */
export const LEFT_PANEL_TABS = ['animations', 'features', 'view'] as const

/** Valid right panel tab IDs */
export const RIGHT_PANEL_TABS = RIGHT_PANEL_TAB_IDS

/** Valid dialog IDs */
export const DIALOG_IDS = [
  'lottery',
  'figmachainoffer',
  'wheel',
  'flashoffer',
  'dailyreward',
  'sequentialslimquest',
] as const

/** Valid backoffice editor IDs */
export const BO_EDITOR_IDS = ['chainoffer'] as const

/** Valid map type presets */
export const BO_MAP_TYPES = ['list', 'figma_map', 'dynamic_figma'] as const

const LEGACY_BO_VIEW_IDS = [
  'collectiblesitems',
  'collectibleswizard',
  'collectiblesanalytics',
] as const satisfies readonly BoViewParam[]

/** Valid backoffice view IDs */
export const BO_VIEW_IDS = [...gamingFeatureViewUrlParams, ...LEGACY_BO_VIEW_IDS] as readonly BoViewParam[]

/** Valid backoffice category URL params */
export const BO_CATEGORY_IDS: readonly BoCategoryParam[] = BO_CATEGORY_URL_PARAMS

/** Valid backoffice account tab IDs */
export const BO_ACCOUNT_TAB_IDS = accountMainTabUrlParams

/** Valid wheel theme IDs */
export const WHEEL_THEME_IDS = ['default', 'loyalty_wheel', 'playfame_birthday', 'figma_wheel'] as const

/** Valid viewport mode IDs */
export const VIEWPORT_MODE_IDS = ['mobile', 'desktop'] as const

/** Valid figma theme mode IDs */
export const FIGMA_THEME_IDS = ['classic', 'dynamic'] as const

/** Valid profile account-section IDs from the profile account-section registry. */
export const PROFILE_SECTION_IDS = ACCOUNT_TARGET_SECTIONS

/* -----------------------------------------------------------------------------
 * Type Guards
 * -------------------------------------------------------------------------- */

/** Type guard for brand ID */
export function isBrandId(value: unknown): value is BrandParam {
  return typeof value === 'string' && BRAND_IDS.includes(value as BrandParam)
}

/** Type guard for backoffice account tab ID */
export function isBoAccountTabId(value: unknown): value is BoAccountTabParam {
  return typeof value === 'string' && BO_ACCOUNT_TAB_IDS.includes(value as BoAccountTabParam)
}

/** Type guard for backoffice category ID */
export function isBoCategoryId(value: unknown): value is BoCategoryParam {
  return typeof value === 'string' && BO_CATEGORY_IDS.includes(value as BoCategoryParam)
}

/** Type guard for wheel theme ID */
export function isWheelThemeId(value: unknown): value is WheelThemeParam {
  return typeof value === 'string' && WHEEL_THEME_IDS.includes(value as WheelThemeParam)
}

/** Type guard for figma theme mode ID */
export function isFigmaThemeId(value: unknown): value is FigmaThemeParam {
  return typeof value === 'string' && FIGMA_THEME_IDS.includes(value as FigmaThemeParam)
}

/** Type guard for backoffice editor ID */
export function isBoEditorId(value: unknown): value is BoEditorParam {
  return typeof value === 'string' && BO_EDITOR_IDS.includes(value as BoEditorParam)
}

/** Type guard for map type preset */
export function isBoMapType(value: unknown): value is BoMapTypeParam {
  return typeof value === 'string' && BO_MAP_TYPES.includes(value as BoMapTypeParam)
}

/** Type guard for backoffice view ID */
export function isBoViewId(value: unknown): value is BoViewParam {
  return typeof value === 'string' && BO_VIEW_IDS.includes(value as BoViewParam)
}

/** Type guard for left panel tab */
export function isLeftPanelTab(value: unknown): value is LeftPanelTabParam {
  return typeof value === 'string' && LEFT_PANEL_TABS.includes(value as LeftPanelTabParam)
}

/** Type guard for right panel tab */
export function isRightPanelTab(value: unknown): value is RightPanelTabParam {
  return isRightPanelTabId(value)
}

/** Type guard for dialog ID */
export function isDialogId(value: unknown): value is DialogParam {
  return typeof value === 'string' && DIALOG_IDS.includes(value as DialogParam)
}

/** Type guard for viewport mode ID */
export function isViewportModeId(value: unknown): value is ViewportModeParam {
  return typeof value === 'string' && VIEWPORT_MODE_IDS.includes(value as ViewportModeParam)
}

/** Type guard for profile account-section ID */
export function isProfileSectionId(value: unknown): value is ProfileSectionParam {
  return typeof value === 'string' && PROFILE_SECTION_IDS.includes(value as ProfileSectionParam)
}
