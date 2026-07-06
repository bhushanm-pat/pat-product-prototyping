import type { WheelConfigPartial, WheelPalettePartial } from '@/app/canvas/types'

export interface WheelThemeConfig {
  /** Unique theme identifier */
  code: string
  /** Display name */
  name: string
  /** Wheel color palette */
  wheelTheme: WheelPalettePartial
  /** Wheel configuration (fonts, button, etc.) */
  wheelConfig: WheelConfigPartial
  /** Icon configuration for segments */
  wheelIcons?: Record<string, { src: string; w: number; h: number }>
  /** Whether wheel scales to container */
  adaptiveWheel: boolean
  /** Celebration animation images */
  celebrationSrcSet?: string[]
  /** Background image for wheel container (CSS url) */
  wheelContainerBg?: string
  /** Title image for theme header */
  titleImage?: string
  /** All images to preload for faster loading */
  imagesToPreload?: string[]
  /** CSS variables and styles for the dialog */
  dialogStyle?: Record<string, string>
}

/** Default font used across PlayFame wheel themes */
export const DEFAULT_FONT = '700 25px Lato, Helvetica, Arial, sans-serif'

export const DEFAULT_WHEEL_CONFIG: WheelConfigPartial = {
  button: {
    font: DEFAULT_FONT,
    text: 'SPIN',
    stroke: 1,
  },
  content: {
    font: DEFAULT_FONT,
  },
}

/** Base path for locally stored random rewards images */
export const IMG_BASE = '/assets/images/random-rewards'

export const DEFAULT_WHEEL_ICONS = {
  purchase_offer: {
    src: `${IMG_BASE}/wheel/present.webp`,
    w: 30,
    h: 30,
  },
  xp_variant: {
    src: `${IMG_BASE}/wheel/xp.webp`,
    w: 30,
    h: 30,
  },
  gc: {
    src: `${IMG_BASE}/wheel/coin.webp`,
    w: 21,
    h: 18,
  },
  sc: {
    src: `${IMG_BASE}/wheel/money.webp`,
    w: 27,
    h: 18,
  },
}

/** Celebration coin images for default theme */
export const DEFAULT_CELEBRATION_SRCSET = [
  `${IMG_BASE}/wheel/celebration/coin_1_v0.webp`,
  `${IMG_BASE}/wheel/celebration/coin_2_v0.webp`,
  `${IMG_BASE}/wheel/celebration/coin_3_v0.webp`,
  `${IMG_BASE}/wheel/celebration/coin_4_v0.webp`,
]

/** Default theme images to preload */
export const DEFAULT_IMAGES_TO_PRELOAD = [
  ...DEFAULT_CELEBRATION_SRCSET,
  DEFAULT_WHEEL_ICONS.purchase_offer.src,
  DEFAULT_WHEEL_ICONS.xp_variant.src,
  DEFAULT_WHEEL_ICONS.gc.src,
  DEFAULT_WHEEL_ICONS.sc.src,
]
