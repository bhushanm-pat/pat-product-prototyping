import type { WheelPalettePartial } from '@/app/canvas/types'
import { DEFAULT_PRIZE_ICONS } from '@/app/types/random-reward'
import { getMegaBonanzaDialogRewardIcon } from '@/app/utils/dialog-assets/megabonanzaDialogAssets'
import {
  DEFAULT_CELEBRATION_SRCSET,
  DEFAULT_WHEEL_CONFIG,
  DEFAULT_WHEEL_ICONS,
  type WheelThemeConfig,
} from '@/app/data/wheel-themes/shared'
import { FIGMA_WHEEL_THEME } from '@/app/data/wheel-themes/figmaTheme'

/**
 * MegaBonanza default wheel palette — gold/orange/dark segments
 * Matches MB's dark neutral + gold accent palette
 */
const MB_DEFAULT_WHEEL_THEME: WheelPalettePartial = {
  rewardContent: '#0a0a0a',
  segment: {
    fillStyles: ['#FBAB00', '#191919', '#f57c00'],
    strokeStyle: '#3A3030',
    fontFillStyles: ['#fff'],
  },
  button: {
    fontFillStyle: '#000',
    fontStrokeStyle: 'rgba(251, 171, 0, 0.7)',
    layer1: {
      variant1: '#FBAB00',
      variant2: '#8B6000',
      variant3: '#FBAB00',
      entries: [
        { d: 0.1, c: 'variant1' },
        { d: 0.48, c: 'variant2' },
        { d: 0.9, c: 'variant3' },
      ],
    },
    layer2: {
      variant1: '#FFD54F',
      variant2: '#C68900',
      entries: [
        { d: 0, c: 'variant1' },
        { d: 1, c: 'variant2' },
      ],
    },
  },
  border: {
    layer1: {
      variant1: '#FFFEDE',
      variant2: '#8B4513',
      variant3: '#D2691E',
      entries: [
        { d: 0, c: 'variant1' },
        { d: 0.4, c: 'variant3' },
        { d: [0.63, 0.65], c: 'variant2' },
        { d: 0.66, c: 'variant3' },
      ],
    },
    layer2: {
      variant1: '#1a1a1a',
      entries: [{ d: 0, c: 'variant1' }],
    },
    layer3: {
      variant1: '#0a0a0a',
      entries: [{ d: 0, c: 'variant1' }],
    },
  },
  lights: {
    variant1: '#FFFEF6',
    variant2: '#FFD54F',
    entries: [
      { d: 0.05, c: 'variant1' },
      { d: [0.2, 0.3], c: 'variant2' },
      { d: 0.6, c: 'variant1' },
    ],
  },
  pointer: {
    layer1: {
      variant1: '#6F6A5F',
      variant2: '#020202',
      entries: [
        { d: 0.05, c: 'variant1' },
        { d: 0.7, c: 'variant2' },
      ],
    },
    layer2: {
      variant1: '#FFEFC6',
      variant2: '#FEC421',
      variant3: '#AF5E00',
      entries: [
        { d: 0.1, c: 'variant1' },
        { d: 0.5, c: 'variant2' },
        { d: 0.8, c: 'variant3' },
      ],
    },
    layer3: {
      variant1: '#F6AC00',
      variant2: '#fff',
      entries: [
        { d: 0.2, c: 'variant1' },
        { d: 0.45, c: 'variant2' },
        { d: 0.6, c: 'variant1' },
      ],
    },
    layer4: {
      variant1: '#B26100',
      variant2: '#FFC733',
      entries: [
        { d: 0.05, c: 'variant1' },
        { d: 0.42, c: 'variant2' },
      ],
    },
    layer5: '#191919',
  },
}

/**
 * MegaBonanza loyalty wheel palette — lime/dark segments with gold accents
 */
const MB_LOYALTY_WHEEL_THEME: WheelPalettePartial = {
  rewardContent: '#0a0a0a',
  segment: {
    fillStyles: ['#C9E900', '#191919', '#8BAD00'],
    strokeStyle: '#3A3030',
    fontFillStyles: ['#fff', '#000'],
  },
  button: {
    fontFillStyle: '#000',
    fontStrokeStyle: 'rgba(201, 233, 0, 0.7)',
    layer1: {
      variant1: '#C9E900',
      variant2: '#6B7D00',
      variant3: '#C9E900',
      entries: [
        { d: 0.1, c: 'variant1' },
        { d: 0.48, c: 'variant2' },
        { d: 0.9, c: 'variant3' },
      ],
    },
    layer2: {
      variant1: '#E0FF33',
      variant2: '#9EB700',
      entries: [
        { d: 0, c: 'variant1' },
        { d: 1, c: 'variant2' },
      ],
    },
  },
  border: {
    layer1: {
      variant1: '#FFFEDE',
      variant2: '#8B4513',
      variant3: '#D2691E',
      entries: [
        { d: 0, c: 'variant1' },
        { d: 0.4, c: 'variant3' },
        { d: [0.63, 0.65], c: 'variant2' },
        { d: 0.66, c: 'variant3' },
      ],
    },
    layer2: {
      variant1: '#1a1a1a',
      entries: [{ d: 0, c: 'variant1' }],
    },
    layer3: {
      variant1: '#0a0a0a',
      entries: [{ d: 0, c: 'variant1' }],
    },
  },
  lights: {
    variant1: '#FFFEF6',
    variant2: '#E0FF33',
    entries: [
      { d: 0.05, c: 'variant1' },
      { d: [0.2, 0.3], c: 'variant2' },
      { d: 0.6, c: 'variant1' },
    ],
  },
  pointer: {
    layer1: {
      variant1: '#6F6A5F',
      variant2: '#020202',
      entries: [
        { d: 0.05, c: 'variant1' },
        { d: 0.7, c: 'variant2' },
      ],
    },
    layer2: {
      variant1: '#FFEFC6',
      variant2: '#FEC421',
      variant3: '#AF5E00',
      entries: [
        { d: 0.1, c: 'variant1' },
        { d: 0.5, c: 'variant2' },
        { d: 0.8, c: 'variant3' },
      ],
    },
    layer3: {
      variant1: '#F6AC00',
      variant2: '#fff',
      entries: [
        { d: 0.2, c: 'variant1' },
        { d: 0.45, c: 'variant2' },
        { d: 0.6, c: 'variant1' },
      ],
    },
    layer4: {
      variant1: '#B26100',
      variant2: '#FFC733',
      entries: [
        { d: 0.05, c: 'variant1' },
        { d: 0.42, c: 'variant2' },
      ],
    },
    layer5: '#191919',
  },
}

const MB_WHEEL_ICONS = {
  ...DEFAULT_WHEEL_ICONS,
  free_spin: {
    src:
      getMegaBonanzaDialogRewardIcon('free_spin') ??
      DEFAULT_PRIZE_ICONS.free_spin?.src ??
      '/assets/images/rewards/free-spins.webp',
    w: 30,
    h: 20,
  },
  gc: {
    src: getMegaBonanzaDialogRewardIcon('gc') ?? DEFAULT_WHEEL_ICONS.gc.src,
    w: 30,
    h: 30,
  },
  sc: {
    src: getMegaBonanzaDialogRewardIcon('sc') ?? DEFAULT_WHEEL_ICONS.sc.src,
    w: 26,
    h: 30,
  },
}

const MB_IMAGES_TO_PRELOAD = [
  ...DEFAULT_CELEBRATION_SRCSET,
  MB_WHEEL_ICONS.purchase_offer.src,
  MB_WHEEL_ICONS.xp_variant.src,
  MB_WHEEL_ICONS.free_spin.src,
  MB_WHEEL_ICONS.gc.src,
  MB_WHEEL_ICONS.sc.src,
]

const MB_DEFAULT_THEME: WheelThemeConfig = {
  code: 'default',
  name: 'Default (MegaBonanza)',
  wheelTheme: MB_DEFAULT_WHEEL_THEME,
  wheelConfig: DEFAULT_WHEEL_CONFIG,
  wheelIcons: MB_WHEEL_ICONS,
  adaptiveWheel: false,
  celebrationSrcSet: DEFAULT_CELEBRATION_SRCSET,
  imagesToPreload: MB_IMAGES_TO_PRELOAD,
}

const MB_LOYALTY_WHEEL_THEME_CONFIG: WheelThemeConfig = {
  code: 'loyalty_wheel',
  name: 'Loyalty Wheel (MegaBonanza)',
  wheelTheme: MB_LOYALTY_WHEEL_THEME,
  wheelConfig: DEFAULT_WHEEL_CONFIG,
  wheelIcons: MB_WHEEL_ICONS,
  adaptiveWheel: false,
  celebrationSrcSet: DEFAULT_CELEBRATION_SRCSET,
  imagesToPreload: MB_IMAGES_TO_PRELOAD,
}

/** MegaBonanza-family wheel theme registry. */
export const MEGABONANZA_WHEEL_THEMES: Record<string, WheelThemeConfig> = {
  default: MB_DEFAULT_THEME,
  loyalty_wheel: MB_LOYALTY_WHEEL_THEME_CONFIG,
  figma_wheel: FIGMA_WHEEL_THEME,
}
