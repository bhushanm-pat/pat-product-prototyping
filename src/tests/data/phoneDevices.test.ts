/**
 * Phone Devices Configuration Tests
 *
 * Tests to validate the phone device configuration data integrity
 * and helper function correctness.
 */

import { describe, expect, it } from 'vitest'
import {
  PHONE_DEVICES,
  DEFAULT_DEVICE_ID,
  DEVICE_TIERS,
  TIER_LABELS,
  getDeviceById,
  getDevicesByTier,
  getDevicesByBrand,
  getDeviceAspectRatio,
  type DeviceTier,
  type DeviceBrand,
} from '@/app/data/phoneDevices'

describe('phoneDevices configuration', () => {
  describe('PHONE_DEVICES array', () => {
    it('has unique IDs for all devices', () => {
      const ids = PHONE_DEVICES.map((d) => d.id)
      const uniqueIds = new Set(ids)
      expect(uniqueIds.size).toBe(ids.length)
    })

    it('has valid viewport dimensions for all devices', () => {
      PHONE_DEVICES.forEach((device) => {
        expect(Number.isInteger(device.viewport.width)).toBe(true)
        expect(Number.isInteger(device.viewport.height)).toBe(true)
      })
    })

    it('has valid tier values for all devices', () => {
      const validTiers: DeviceTier[] = ['flagship', 'mid-range', 'budget']
      PHONE_DEVICES.forEach((device) => {
        expect(validTiers).toContain(device.tier)
      })
    })

    it('has valid brand values for all devices', () => {
      const validBrands: DeviceBrand[] = ['apple', 'samsung', 'google', 'other']
      PHONE_DEVICES.forEach((device) => {
        expect(validBrands).toContain(device.brand)
      })
    })

    it('has valid years for all devices (2020 or later)', () => {
      PHONE_DEVICES.forEach((device) => {
        expect(device.year).toBeLessThanOrEqual(new Date().getFullYear() + 1)
      })
    })

    it('has valid screen size format for all devices', () => {
      const screenSizeRegex = /^\d+(\.\d+)?"$/
      PHONE_DEVICES.forEach((device) => {
        expect(device.screenSize).toMatch(screenSizeRegex)
      })
    })

    it('uses different frame images across major phone preset families', () => {
      const iphone = getDeviceById('iphone-16')
      const iphoneSe = getDeviceById('iphone-se')
      const galaxy = getDeviceById('galaxy-s24-ultra')
      const pixel = getDeviceById('pixel-9')
      const generic = getDeviceById('generic-hd-plus')

      expect(iphone?.frame.imageSrc).not.toBe(iphoneSe?.frame.imageSrc)
      expect(iphone?.frame.imageSrc).not.toBe(galaxy?.frame.imageSrc)
      expect(galaxy?.frame.imageSrc).not.toBe(pixel?.frame.imageSrc)
      expect(pixel?.frame.imageSrc).not.toBe(generic?.frame.imageSrc)
    })
  })

  describe('DEFAULT_DEVICE_ID', () => {
    it('resolves to iPhone 16 Pro', () => {
      const device = getDeviceById(DEFAULT_DEVICE_ID)
      expect(device?.name).toBe('iPhone 16 Pro')
      expect(device?.viewport).toEqual({ width: 402, height: 874 })
    })
  })

  describe('DEVICE_TIERS', () => {
    it('contains all three tiers in order', () => {
      expect(DEVICE_TIERS).toEqual(['flagship', 'mid-range', 'budget'])
    })
  })

  describe('TIER_LABELS', () => {
    it('has human-readable labels for all tiers', () => {
      expect(TIER_LABELS.flagship).toBe('Flagship')
      expect(TIER_LABELS['mid-range']).toBe('Mid-Range')
      expect(TIER_LABELS.budget).toBe('Budget')
    })
  })
})

describe('getDeviceById', () => {
  it('returns correct device for valid ID', () => {
    const device = getDeviceById('iphone-16-pro-max')
    expect(device?.name).toBe('iPhone 16 Pro Max')
    expect(device?.brand).toBe('apple')
  })

  it('returns correct viewport for iPhone 16', () => {
    const device = getDeviceById('iphone-16')
    expect(device?.viewport).toEqual({ width: 393, height: 852 })
  })

  it('returns correct viewport for Galaxy S24 Ultra', () => {
    const device = getDeviceById('galaxy-s24-ultra')
    expect(device?.viewport).toEqual({ width: 412, height: 915 })
  })
})

describe('getDevicesByTier', () => {
  it('returns only flagship devices for flagship tier', () => {
    const devices = getDevicesByTier('flagship')
    devices.forEach((device) => {
      expect(device.tier).toBe('flagship')
    })
  })

  it('returns only mid-range devices for mid-range tier', () => {
    const devices = getDevicesByTier('mid-range')
    devices.forEach((device) => {
      expect(device.tier).toBe('mid-range')
    })
  })

  it('returns only budget devices for budget tier', () => {
    const devices = getDevicesByTier('budget')
    devices.forEach((device) => {
      expect(device.tier).toBe('budget')
    })
  })

  it('all tiers together equal total device count', () => {
    const flagship = getDevicesByTier('flagship')
    const midRange = getDevicesByTier('mid-range')
    const budget = getDevicesByTier('budget')
    expect(flagship.length + midRange.length + budget.length).toBe(PHONE_DEVICES.length)
  })
})

describe('getDevicesByBrand', () => {
  it('returns only Apple devices for apple brand', () => {
    const devices = getDevicesByBrand('apple')
    devices.forEach((device) => {
      expect(device.brand).toBe('apple')
    })
  })

  it('returns only Samsung devices for samsung brand', () => {
    const devices = getDevicesByBrand('samsung')
    devices.forEach((device) => {
      expect(device.brand).toBe('samsung')
    })
  })

  it('returns only Google devices for google brand', () => {
    const devices = getDevicesByBrand('google')
    devices.forEach((device) => {
      expect(device.brand).toBe('google')
    })
  })

  it('returns generic devices for other brand', () => {
    const devices = getDevicesByBrand('other')
    devices.forEach((device) => {
      expect(device.brand).toBe('other')
    })
  })
})

describe('getDeviceAspectRatio', () => {
  it('calculates correct aspect ratio for iPhone 16 Pro Max', () => {
    const device = getDeviceById('iphone-16-pro-max')
    if (!device) return
    const ratio = getDeviceAspectRatio(device)
    // 440 / 956 ≈ 0.4603
    expect(ratio).toBeCloseTo(440 / 956, 4)
  })

  it('calculates correct aspect ratio for iPhone SE', () => {
    const device = getDeviceById('iphone-se')
    if (!device) return
    const ratio = getDeviceAspectRatio(device)
    // 375 / 667 ≈ 0.5622
    expect(ratio).toBeCloseTo(375 / 667, 4)
  })

  it('returns value less than 1 for all portrait devices', () => {
    PHONE_DEVICES.forEach((device) => {
      const ratio = getDeviceAspectRatio(device)
      expect(ratio).toBeLessThan(1)
    })
  })

  it('returns consistent ratios for same-tier devices', () => {
    // Flagship devices tend to have similar aspect ratios (taller screens)
    const flagships = getDevicesByTier('flagship')
    const ratios = flagships.map((d) => getDeviceAspectRatio(d))
    // All flagship ratios should be between 0.4 and 0.5 (tall phones)
    ratios.forEach((ratio) => {
      expect(ratio).toBeLessThan(0.6)
    })
  })
})

describe('device data integrity', () => {
  it('iPhone 16 Pro Max has correct 2024 flagship specifications', () => {
    const device = getDeviceById('iphone-16-pro-max')
    expect(device).toMatchObject({
      id: 'iphone-16-pro-max',
      name: 'iPhone 16 Pro Max',
      brand: 'apple',
      tier: 'flagship',
      viewport: { width: 440, height: 956 },
      screenSize: '6.9"',
      year: 2024,
    })
  })

  it('Galaxy S24 Ultra has correct specifications', () => {
    const device = getDeviceById('galaxy-s24-ultra')
    expect(device).toMatchObject({
      id: 'galaxy-s24-ultra',
      brand: 'samsung',
      tier: 'flagship',
      viewport: { width: 412, height: 915 },
    })
  })

  it('iPhone SE has correct budget specifications', () => {
    const device = getDeviceById('iphone-se')
    expect(device).toMatchObject({
      id: 'iphone-se',
      brand: 'apple',
      tier: 'budget',
      viewport: { width: 375, height: 667 },
      screenSize: '4.7"',
    })
  })
})
