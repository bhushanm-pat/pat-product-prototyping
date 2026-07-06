/**
 * URL Parameter Types
 *
 * Type definitions for URL parameter parsing and deep-linking.
 * Consumed by urlParamConstants.ts (type guards) and urlParams.ts (parsing).
 *
 * @module utils/urlParamTypes
 */

import type { BrandId } from '@/app/brands/_ids'
import type { AccountTargetSection } from '@/app/pages/NewProfilePage/lib/profileSections'
import type { AccountMainTabUrlParam } from '@/backoffice/config/accountNavigation'
import type { BackofficeCategoryUrlParam } from '@/backoffice/config/boCategories'
import type { GamingFeatureViewUrlParam } from '@/backoffice/config/gamingNavigation'
import type { RightPanelTabId } from '@/utils/rightPanelTabs'

/* -----------------------------------------------------------------------------
 * Tab & Dialog Types
 * -------------------------------------------------------------------------- */

/**
 * Valid tab IDs for URL parameters
 */
export type LeftPanelTabParam = 'animations' | 'features' | 'view'
export type RightPanelTabParam = RightPanelTabId

/**
 * Valid dialog IDs for URL parameters
 */
export type DialogParam = 'lottery' | 'figmachainoffer' | 'wheel' | 'flashoffer' | 'dailyreward' | 'sequentialslimquest'

/**
 * Valid figma chain offer theme modes for URL parameters
 */
export type FigmaThemeParam = 'classic' | 'dynamic'

/**
 * Valid backoffice editor IDs for URL parameters
 */
export type BoEditorParam = 'chainoffer'

/**
 * Valid map type presets for chain offer editor
 */
export type BoMapTypeParam = 'list' | 'figma_map' | 'dynamic_figma'

/**
 * Legacy backoffice gaming view aliases accepted for older shared URLs.
 */
type LegacyBoViewParam = 'collectiblesitems' | 'collectibleswizard' | 'collectiblesanalytics'

/**
 * Valid backoffice view IDs for URL parameters
 */
export type BoViewParam = GamingFeatureViewUrlParam | LegacyBoViewParam

/**
 * Valid backoffice account tab IDs for URL parameters.
 */
export type BoAccountTabParam = AccountMainTabUrlParam

/**
 * Valid backoffice category IDs for URL parameters
 */
export type BoCategoryParam = BackofficeCategoryUrlParam

/**
 * Valid wheel theme IDs for URL parameters
 */
export type WheelThemeParam = 'default' | 'loyalty_wheel' | 'playfame_birthday' | 'figma_wheel'

/** Valid brand IDs for URL parameters */
export type BrandParam = BrandId

/** Valid viewport mode IDs for URL parameters */
export type ViewportModeParam = 'mobile' | 'desktop'

/**
 * Valid profile account-section IDs for URL parameters.
 *
 * Alias kept stable for URL callers while the profile page logic owns the
 * accepted account-section registry.
 */
export type ProfileSectionParam = AccountTargetSection

/* -----------------------------------------------------------------------------
 * URL Params Interface
 * -------------------------------------------------------------------------- */

export interface UrlParams {
  // Brand
  /** Brand to activate: 'playfame', 'megabonanza', 'jackpota', 'spindoo', or 'ace' */
  b?: BrandParam

  // Layout/View mode
  /** Active mode: 'fe' (frontend) or 'bo' (backoffice) */
  m?: 'fe' | 'bo'
  /** Left panel: false/0 = hidden, true/1 = show (default tab), or tab ID to show with specific tab */
  lp?: boolean | LeftPanelTabParam
  /** Right panel: false/0 = hidden, true/1 = show (default tab), or tab ID to show with specific tab */
  rp?: boolean | RightPanelTabParam
  /** Theme: 'd' (dark) or 'l' (light) */
  t?: 'd' | 'l'
  /** Viewport width in pixels */
  w?: number
  /** Viewport mode: 'mobile' or 'desktop' (desktop only works on DESKTOP_PREVIEW_ROUTES) */
  vm?: ViewportModeParam

  // Creator mode
  /** Enable creator mode */
  cm?: boolean
  /** Enable creator streaming */
  cs?: boolean
  /** Streaming method: 'w' (webrtc) or 'r' (rtmp) */
  sm?: 'w' | 'r'
  /** Number of Play Together viewers */
  v?: number

  // Route
  /** Initial route path */
  r?: string

  // Dialog
  /** Dialog to open: 'lottery' | 'figmachainoffer' | 'wheel' | 'flashoffer' | 'dailyreward' | 'sequentialslimquest' */
  d?: DialogParam
  /** Wheel theme when d=wheel: 'default' | 'loyalty_wheel' | 'playfame_birthday' | 'figma_wheel' */
  wt?: WheelThemeParam
  /** Figma chain offer theme when d=figmachainoffer: 'classic' | 'dynamic' */
  ft?: FigmaThemeParam
  /** Flash offer tier when d=flashoffer: 0, 1, or 2 (default: random) */
  fot?: number

  // Backoffice specific
  /** Backoffice category: 'gaming' | 'account' | 'payment' */
  boc?: BoCategoryParam
  /** Backoffice view to navigate to */
  bov?: BoViewParam
  /** Backoffice payment view to navigate to */
  bop?: string
  /** Backoffice editor to open: 'chainoffer' */
  boe?: BoEditorParam
  /** Map type to preselect in chain offer editor: 'list' | 'spree_list' | 'figma_map' */
  bomt?: BoMapTypeParam
  /** Backoffice account tab to navigate to */
  boat?: BoAccountTabParam
  /** Backoffice Account General Info sub-tab to navigate to */
  boag?: string
  /** Backoffice Account Integrations sub-tab to navigate to */
  boai?: string

  // Profile deep-link
  /**
   * Profile account section to focus. Presence routes brand profile pages to the
   * Account tab; a valid value also scrolls the prototype profile to that section.
   */
  section?: ProfileSectionParam
  /** Guest view: true (1/yes/on) renders the prototype profile in logged-out mode */
  guest?: boolean
}

/* -----------------------------------------------------------------------------
 * Internal Types
 * -------------------------------------------------------------------------- */

/**
 * Parameter definition for parsing
 * - 'booleanOrString' allows both boolean values (true/false/1/0) AND string values (tab IDs)
 */
export interface ParamDefinition {
  type: 'boolean' | 'string' | 'number' | 'booleanOrString'
  /** Longer aliases for readability */
  aliases?: string[]
}
