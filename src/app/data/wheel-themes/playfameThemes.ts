import type { WheelPalettePartial } from '@/app/canvas/types'
import {
  DEFAULT_CELEBRATION_SRCSET,
  DEFAULT_FONT,
  DEFAULT_IMAGES_TO_PRELOAD,
  DEFAULT_WHEEL_CONFIG,
  DEFAULT_WHEEL_ICONS,
  IMG_BASE,
  type WheelThemeConfig,
} from '@/app/data/wheel-themes/shared'

/**
 * Default theme wheel palette - purple/pink/gold colors
 * Matches production default/wheelTheme.json
 */
const DEFAULT_WHEEL_THEME: WheelPalettePartial = {
  rewardContent: '#1D092F',
  segment: {
    fillStyles: ['#DB4EA9', '#221944', '#A305DC'],
    strokeStyle: '#230E0E',
    fontFillStyles: ['#fff'],
  },
  button: {
    fontFillStyle: '#fff',
    fontStrokeStyle: 'rgba(14, 171, 189, 0.7)',
    layer1: {
      variant1: '#25ECFF',
      variant2: '#026786',
      variant3: '#25ECFF',
      entries: [
        { d: 0.1, c: 'variant1' },
        { d: 0.48, c: 'variant2' },
        { d: 0.9, c: 'variant3' },
      ],
    },
    layer2: {
      variant1: '#84FBEF',
      variant2: '#3B84AB',
      entries: [
        { d: 0, c: 'variant1' },
        { d: 1, c: 'variant2' },
      ],
    },
  },
  border: {
    layer1: {
      variant1: '#FFFEDE',
      variant2: '#D25F27',
      variant3: '#EE8C27',
      entries: [
        { d: 0, c: 'variant1' },
        { d: 0.4, c: 'variant3' },
        { d: [0.63, 0.65], c: 'variant2' },
        { d: 0.66, c: 'variant3' },
      ],
    },
    layer2: {
      variant1: '#241E1E',
      entries: [{ d: 0, c: 'variant1' }],
    },
    layer3: {
      variant1: '#010101',
      entries: [{ d: 0, c: 'variant1' }],
    },
  },
  lights: {
    variant1: '#FFFEF6',
    variant2: '#F8EDAD',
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
    layer5: '#2A1C4D',
  },
}

export const DEFAULT_THEME: WheelThemeConfig = {
  code: 'default',
  name: 'Default',
  wheelTheme: DEFAULT_WHEEL_THEME,
  wheelConfig: DEFAULT_WHEEL_CONFIG,
  wheelIcons: DEFAULT_WHEEL_ICONS,
  adaptiveWheel: false,
  celebrationSrcSet: DEFAULT_CELEBRATION_SRCSET,
  imagesToPreload: DEFAULT_IMAGES_TO_PRELOAD,
  // Default theme has no background or title image - uses standard dialog styling
}

/**
 * Loyalty wheel theme palette - purple/blue gradient segments with golden border
 * Matches production loyaltyWheel/wheelTheme.json
 */
const LOYALTY_WHEEL_THEME: WheelPalettePartial = {
  rewardContent: '#1D092F',
  segment: {
    fillStyles: [
      {
        variant1: '#bf3de6',
        variant2: '#7b188c',
        entries: [
          { d: [0], c: 'variant1' },
          { d: [0.7], c: 'variant2' },
        ],
      },
      {
        variant1: '#02bcfe',
        variant2: '#045fed',
        entries: [
          { d: [0], c: 'variant1' },
          { d: [0.7], c: 'variant2' },
        ],
      },
    ],
    fillStyleSpecial: {
      variant1: '#fbe252',
      variant2: '#d68e1a',
      entries: [
        { d: [0], c: 'variant1' },
        { d: [0.7], c: 'variant2' },
      ],
    },
    strokeStyle: '#E3A802',
    fontFillStyles: ['#fff'],
    fontStrokeStyles: ['transparent'],
  },
  border: {
    layer1: {
      variant1: '#3221a5',
      variant2: '#543bdb',
      variant3: '#957df7',
      entries: [
        { d: 0, c: 'variant1' },
        { d: 0.4, c: 'variant3' },
        { d: 0.7, c: 'variant2' },
        { d: 1, c: 'variant3' },
      ],
    },
    layer2: {
      variant1: '#ea5501',
      variant2: '#ffc23d',
      variant3: '#fb8601',
      entries: [
        { d: 0, c: 'variant3' },
        { d: 0.4, c: 'variant2' },
        { d: 0.7, c: 'variant3' },
        { d: 1, c: 'variant1' },
      ],
    },
    layer3: 'transparent',
  },
  lights: {
    variant1: '#FFFEF6',
    variant2: '#F8EDAD',
    entries: [
      { d: 0.05, c: 'variant1' },
      { d: [0.2, 0.3], c: 'variant2' },
      { d: 0.6, c: 'variant1' },
    ],
  },
  buttonImage: {
    shadowBlur: 0,
  },
}

/** Loyalty wheel image assets */
const LOYALTY_IMAGES = {
  button: `${IMG_BASE}/loyalty-wheel/button_v4.webp`,
  pointer: `${IMG_BASE}/loyalty-wheel/pointer-up_v2.webp`,
  wheelBg: `${IMG_BASE}/loyalty-wheel/wheel-bg.webp`,
  title: `${IMG_BASE}/loyalty-wheel/title.webp`,
}

/** Loyalty wheel confetti images */
const LOYALTY_CELEBRATION_SRCSET = [
  `${IMG_BASE}/loyalty-wheel/confetti-1.webp`,
  `${IMG_BASE}/loyalty-wheel/confetti-2.webp`,
  `${IMG_BASE}/loyalty-wheel/confetti-3.webp`,
  `${IMG_BASE}/loyalty-wheel/confetti-4.webp`,
]

/** All loyalty wheel images to preload */
const LOYALTY_IMAGES_TO_PRELOAD = [
  LOYALTY_IMAGES.button,
  LOYALTY_IMAGES.pointer,
  LOYALTY_IMAGES.wheelBg,
  LOYALTY_IMAGES.title,
  ...LOYALTY_CELEBRATION_SRCSET,
]

export const LOYALTY_WHEEL_THEME_CONFIG: WheelThemeConfig = {
  code: 'loyalty_wheel',
  name: 'Loyalty Wheel',
  wheelTheme: LOYALTY_WHEEL_THEME,
  wheelConfig: {
    ...DEFAULT_WHEEL_CONFIG,
    content: {
      font: DEFAULT_FONT,
      stroke: 0.75,
    },
  },
  wheelIcons: {
    ...DEFAULT_WHEEL_ICONS,
    button: {
      src: LOYALTY_IMAGES.button,
      w: 50,
      h: 50,
    },
    pointer: {
      src: LOYALTY_IMAGES.pointer,
      w: 50,
      h: 50,
    },
  },
  adaptiveWheel: true,
  celebrationSrcSet: LOYALTY_CELEBRATION_SRCSET,
  wheelContainerBg: LOYALTY_IMAGES.wheelBg,
  titleImage: LOYALTY_IMAGES.title,
  imagesToPreload: LOYALTY_IMAGES_TO_PRELOAD,
}

/**
 * Birthday theme wheel palette - purple/magenta color scheme
 * Matches production playfameBirthday/wheelTheme.json
 */
const BIRTHDAY_WHEEL_THEME: WheelPalettePartial = {
  rewardContent: '#1D092F',
  segment: {
    fillStyles: [
      {
        variant1: '#754289',
        variant2: '#401850',
        entries: [
          { d: 0, c: 'variant1' },
          { d: 1, c: 'variant2' },
        ],
      },
      {
        variant1: '#9232b0',
        variant2: '#7b168c',
        entries: [
          { d: 0, c: 'variant1' },
          { d: 1, c: 'variant2' },
        ],
      },
    ],
    fillStyleSpecial: {
      variant1: '#ddbb0d',
      variant2: '#d6671a',
      entries: [
        { d: 0, c: 'variant1' },
        { d: 1, c: 'variant2' },
      ],
    },
    strokeStyle: '#e3a802',
    fontFillStyles: ['#fff'],
    fontStrokeStyles: ['transparent'],
  },
  border: {
    layer1: {
      variant1: '#7a468e',
      variant2: '#502e5e',
      entries: [
        { d: 0, c: 'variant1' },
        { d: 1, c: 'variant2' },
      ],
    },
    layer2: {
      variant1: '#fffddb',
      variant2: '#f9a427',
      variant3: '#d25e27',
      variant4: '#fea527',
      variant5: '#e17927',
      entries: [
        { d: 0, c: 'variant1' },
        { d: 0.3, c: 'variant2' },
        { d: [0.63, 0.65], c: 'variant3' },
        { d: 0.66, c: 'variant4' },
        { d: 1, c: 'variant5' },
      ],
    },
    layer3: '#391148',
  },
  lights: {
    variant1: '#FFFEF6',
    variant2: '#F8EDAD',
    entries: [
      { d: 0.05, c: 'variant1' },
      { d: [0.2, 0.3], c: 'variant2' },
      { d: 0.6, c: 'variant1' },
    ],
  },
  buttonImage: {
    shadowBlur: 0,
  },
}

/** Birthday theme image assets */
const BIRTHDAY_IMAGES = {
  button: `${IMG_BASE}/birthday/button.webp`,
  pointer: `${IMG_BASE}/birthday/pointer_v4.webp`,
  wheelBg: `${IMG_BASE}/birthday/wheel-bg.webp`,
  title: `${IMG_BASE}/birthday/title.webp`,
}

/** Birthday celebration coin images */
const BIRTHDAY_CELEBRATION_SRCSET = [
  `${IMG_BASE}/birthday/coin-1.webp`,
  `${IMG_BASE}/birthday/coin-2.webp`,
  `${IMG_BASE}/birthday/coin-3.webp`,
  `${IMG_BASE}/birthday/coin-4.webp`,
]

/** All birthday theme images to preload */
const BIRTHDAY_IMAGES_TO_PRELOAD = [
  BIRTHDAY_IMAGES.button,
  BIRTHDAY_IMAGES.pointer,
  BIRTHDAY_IMAGES.wheelBg,
  BIRTHDAY_IMAGES.title,
  ...BIRTHDAY_CELEBRATION_SRCSET,
]

export const PLAYFAME_BIRTHDAY_THEME: WheelThemeConfig = {
  code: 'playfame_birthday',
  name: 'PlayFame Birthday',
  wheelTheme: BIRTHDAY_WHEEL_THEME,
  wheelConfig: {
    ...DEFAULT_WHEEL_CONFIG,
    content: {
      font: DEFAULT_FONT,
      stroke: 0.75,
    },
  },
  wheelIcons: {
    ...DEFAULT_WHEEL_ICONS,
    button: {
      src: BIRTHDAY_IMAGES.button,
      w: 50,
      h: 50,
    },
    pointer: {
      src: BIRTHDAY_IMAGES.pointer,
      w: 50,
      h: 50,
    },
  },
  adaptiveWheel: true,
  celebrationSrcSet: BIRTHDAY_CELEBRATION_SRCSET,
  wheelContainerBg: BIRTHDAY_IMAGES.wheelBg,
  titleImage: BIRTHDAY_IMAGES.title,
  imagesToPreload: BIRTHDAY_IMAGES_TO_PRELOAD,
}

/** PlayFame wheel theme registry. */
export const PLAYFAME_WHEEL_THEMES: Record<string, WheelThemeConfig> = {
  default: DEFAULT_THEME,
  loyalty_wheel: LOYALTY_WHEEL_THEME_CONFIG,
  playfame_birthday: PLAYFAME_BIRTHDAY_THEME,
}
