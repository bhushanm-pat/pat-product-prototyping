/**
 * Phone Device Configuration
 *
 * Configuration-driven phone viewport data for the View tab's Phone Size section.
 * All device definitions are centralized here to avoid hardcoded conditionals.
 *
 * Data sourced from:
 * - YesViz (https://yesviz.com/iphones.php)
 * - Screen Size Checker (https://screensizechecker.com/devices/android-viewport-sizes)
 * - Counterpoint Research Q3 2025 market data
 *
 * @remarks
 * - Viewport dimensions are in CSS pixels (not physical pixels)
 * - Devices are grouped by tier for UI organization
 * - Update annually to reflect current market devices
 */

/** Device manufacturer brand */
export type DeviceBrand = 'apple' | 'samsung' | 'google' | 'other'

/** Device market segment */
export type DeviceTier = 'flagship' | 'mid-range' | 'budget'

/** Visual fake-phone frame family used around a device preview. */
export type PhoneDeviceFrameId =
  'apple-dynamic-island' | 'apple-home-button' | 'samsung-ultra' | 'pixel-rounded' | 'generic-rounded'

/** Bezel offsets between the outer fake-phone image and app viewport. */
export interface PhoneDeviceFrameInsets {
  /** Leading inline bezel in CSS pixels before preview scaling */
  inlineStart: number
  /** Trailing inline bezel in CSS pixels before preview scaling */
  inlineEnd: number
  /** Top bezel in CSS pixels before preview scaling */
  blockStart: number
  /** Bottom bezel in CSS pixels before preview scaling */
  blockEnd: number
}

/**
 * Fake-phone frame image and geometry used by the preview harness.
 */
export interface PhoneDeviceFrame {
  /** Stable frame family identifier */
  id: PhoneDeviceFrameId
  /** Public image URL rendered behind the app viewport */
  imageSrc: string
  /** Bezel offsets between frame edge and viewport */
  insets: PhoneDeviceFrameInsets
  /** App viewport corner radius in CSS pixels before preview scaling */
  screenRadius: number
}

/**
 * Phone device specification
 */
export interface PhoneDevice {
  /** Unique identifier for the device */
  id: string
  /** Display name shown in UI */
  name: string
  /** Device manufacturer */
  brand: DeviceBrand
  /** Market segment tier */
  tier: DeviceTier
  /** CSS viewport dimensions */
  viewport: {
    /** Width in CSS pixels */
    width: number
    /** Height in CSS pixels */
    height: number
  }
  /** Physical screen size (diagonal) */
  screenSize: string
  /** Release year */
  year: number
  /** Fake-phone frame image and bezel geometry */
  frame: PhoneDeviceFrame
}

/**
 * Fake phone frame presets shared by individual phone devices.
 */
export const PHONE_DEVICE_FRAMES: Record<PhoneDeviceFrameId, PhoneDeviceFrame> = {
  'apple-dynamic-island': {
    id: 'apple-dynamic-island',
    imageSrc: '/assets/images/device-frames/apple-dynamic-island.svg',
    insets: { inlineStart: 16, inlineEnd: 16, blockStart: 24, blockEnd: 20 },
    screenRadius: 38,
  },
  'apple-home-button': {
    id: 'apple-home-button',
    imageSrc: '/assets/images/device-frames/apple-home-button.svg',
    insets: { inlineStart: 14, inlineEnd: 14, blockStart: 62, blockEnd: 76 },
    screenRadius: 4,
  },
  'samsung-ultra': {
    id: 'samsung-ultra',
    imageSrc: '/assets/images/device-frames/samsung-ultra.svg',
    insets: { inlineStart: 12, inlineEnd: 12, blockStart: 20, blockEnd: 18 },
    screenRadius: 22,
  },
  'pixel-rounded': {
    id: 'pixel-rounded',
    imageSrc: '/assets/images/device-frames/pixel-rounded.svg',
    insets: { inlineStart: 14, inlineEnd: 14, blockStart: 22, blockEnd: 18 },
    screenRadius: 30,
  },
  'generic-rounded': {
    id: 'generic-rounded',
    imageSrc: '/assets/images/device-frames/generic-rounded.svg',
    insets: { inlineStart: 12, inlineEnd: 12, blockStart: 22, blockEnd: 18 },
    screenRadius: 18,
  },
}

/**
 * Complete list of phone devices available for viewport simulation.
 * Ordered by tier, then by brand prominence, then by size (largest first).
 */
export const PHONE_DEVICES: PhoneDevice[] = [
  // ============================================
  // FLAGSHIP DEVICES
  // ============================================

  // Apple Flagship
  {
    id: 'iphone-16-pro-max',
    name: 'iPhone 16 Pro Max',
    brand: 'apple',
    tier: 'flagship',
    viewport: { width: 440, height: 956 },
    screenSize: '6.9"',
    year: 2024,
    frame: PHONE_DEVICE_FRAMES['apple-dynamic-island'],
  },
  {
    id: 'iphone-16-pro',
    name: 'iPhone 16 Pro',
    brand: 'apple',
    tier: 'flagship',
    viewport: { width: 402, height: 874 },
    screenSize: '6.3"',
    year: 2024,
    frame: PHONE_DEVICE_FRAMES['apple-dynamic-island'],
  },

  // Samsung Flagship
  {
    id: 'galaxy-s24-ultra',
    name: 'Galaxy S24 Ultra',
    brand: 'samsung',
    tier: 'flagship',
    viewport: { width: 412, height: 915 },
    screenSize: '6.8"',
    year: 2024,
    frame: PHONE_DEVICE_FRAMES['samsung-ultra'],
  },
  {
    id: 'galaxy-s24-plus',
    name: 'Galaxy S24+',
    brand: 'samsung',
    tier: 'flagship',
    viewport: { width: 384, height: 854 },
    screenSize: '6.7"',
    year: 2024,
    frame: PHONE_DEVICE_FRAMES['samsung-ultra'],
  },

  // Google Flagship
  {
    id: 'pixel-9-pro',
    name: 'Pixel 9 Pro',
    brand: 'google',
    tier: 'flagship',
    viewport: { width: 412, height: 915 },
    screenSize: '6.3"',
    year: 2024,
    frame: PHONE_DEVICE_FRAMES['pixel-rounded'],
  },

  // ============================================
  // MID-RANGE DEVICES
  // ============================================

  // Apple Mid-Range
  {
    id: 'iphone-16',
    name: 'iPhone 16',
    brand: 'apple',
    tier: 'mid-range',
    viewport: { width: 393, height: 852 },
    screenSize: '6.1"',
    year: 2024,
    frame: PHONE_DEVICE_FRAMES['apple-dynamic-island'],
  },
  {
    id: 'iphone-15',
    name: 'iPhone 15',
    brand: 'apple',
    tier: 'mid-range',
    viewport: { width: 393, height: 852 },
    screenSize: '6.1"',
    year: 2023,
    frame: PHONE_DEVICE_FRAMES['apple-dynamic-island'],
  },

  // Samsung Mid-Range
  {
    id: 'galaxy-s24',
    name: 'Galaxy S24',
    brand: 'samsung',
    tier: 'mid-range',
    viewport: { width: 360, height: 780 },
    screenSize: '6.2"',
    year: 2024,
    frame: PHONE_DEVICE_FRAMES['samsung-ultra'],
  },
  {
    id: 'galaxy-a54',
    name: 'Galaxy A54',
    brand: 'samsung',
    tier: 'mid-range',
    viewport: { width: 360, height: 800 },
    screenSize: '6.4"',
    year: 2023,
    frame: PHONE_DEVICE_FRAMES['samsung-ultra'],
  },

  // Google Mid-Range
  {
    id: 'pixel-9',
    name: 'Pixel 9',
    brand: 'google',
    tier: 'mid-range',
    viewport: { width: 412, height: 915 },
    screenSize: '6.3"',
    year: 2024,
    frame: PHONE_DEVICE_FRAMES['pixel-rounded'],
  },
  {
    id: 'pixel-8',
    name: 'Pixel 8',
    brand: 'google',
    tier: 'mid-range',
    viewport: { width: 412, height: 915 },
    screenSize: '6.2"',
    year: 2023,
    frame: PHONE_DEVICE_FRAMES['pixel-rounded'],
  },

  // ============================================
  // BUDGET DEVICES
  // ============================================

  // Apple Budget
  {
    id: 'iphone-se',
    name: 'iPhone SE',
    brand: 'apple',
    tier: 'budget',
    viewport: { width: 375, height: 667 },
    screenSize: '4.7"',
    year: 2022,
    frame: PHONE_DEVICE_FRAMES['apple-home-button'],
  },

  // Generic Budget (emerging markets)
  {
    id: 'generic-hd-plus',
    name: 'Generic HD+',
    brand: 'other',
    tier: 'budget',
    viewport: { width: 360, height: 780 },
    screenSize: '6.0"',
    year: 2024,
    frame: PHONE_DEVICE_FRAMES['generic-rounded'],
  },
  {
    id: 'generic-fhd-plus',
    name: 'Generic FHD+',
    brand: 'other',
    tier: 'budget',
    viewport: { width: 360, height: 800 },
    screenSize: '6.5"',
    year: 2024,
    frame: PHONE_DEVICE_FRAMES['generic-rounded'],
  },
]

/**
 * Default device ID used when no selection is made.
 * iPhone 16 Pro is the default mock phone preset when no localStorage
 * selection has been persisted.
 */
export const DEFAULT_DEVICE_ID = 'iphone-16-pro'

/**
 * Finds a device by its unique ID.
 *
 * @param id - Device identifier
 * @returns The matching device or undefined if not found
 *
 * @example
 * ```ts
 * const device = getDeviceById('iphone-16-pro-max')
 * console.log(device?.viewport) // { width: 440, height: 956 }
 * ```
 */
export function getDeviceById(id: string): PhoneDevice | undefined {
  return PHONE_DEVICES.find((device) => device.id === id)
}

/**
 * Filters devices by market tier.
 *
 * @param tier - Target tier ('flagship', 'mid-range', or 'budget')
 * @returns Array of devices in the specified tier
 *
 * @example
 * ```ts
 * const flagships = getDevicesByTier('flagship')
 * // Returns iPhone 16 Pro Max, iPhone 16 Pro, Galaxy S24 Ultra, etc.
 * ```
 */
export function getDevicesByTier(tier: DeviceTier): PhoneDevice[] {
  return PHONE_DEVICES.filter((device) => device.tier === tier)
}

/**
 * Filters devices by manufacturer brand.
 *
 * @param brand - Target brand ('apple', 'samsung', 'google', or 'other')
 * @returns Array of devices from the specified brand
 *
 * @example
 * ```ts
 * const appleDevices = getDevicesByBrand('apple')
 * // Returns all iPhone models
 * ```
 */
export function getDevicesByBrand(brand: DeviceBrand): PhoneDevice[] {
  return PHONE_DEVICES.filter((device) => device.brand === brand)
}

/**
 * Calculates the aspect ratio for a device viewport.
 *
 * @param device - Phone device specification
 * @returns Aspect ratio as width/height decimal
 *
 * @example
 * ```ts
 * const device = getDeviceById('iphone-16-pro-max')
 * const ratio = getDeviceAspectRatio(device!) // ~0.46
 * ```
 */
export function getDeviceAspectRatio(device: PhoneDevice): number {
  return device.viewport.width / device.viewport.height
}

/**
 * Available tiers in display order.
 */
export const DEVICE_TIERS: DeviceTier[] = ['flagship', 'mid-range', 'budget']

/**
 * Human-readable tier labels.
 */
export const TIER_LABELS: Record<DeviceTier, string> = {
  flagship: 'Flagship',
  'mid-range': 'Mid-Range',
  budget: 'Budget',
}
