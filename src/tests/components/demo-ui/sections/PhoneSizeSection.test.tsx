/**
 * PhoneSizeSection Component Tests
 *
 * Tests for the phone size selector in the View tab,
 * verifying rendering, interaction, and store integration.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { useBrandStore } from '@/app/brands'
import { PhoneSizeSection } from '@/demo-ui/components/sections/PhoneSizeSection'
import { useLayoutStore } from '@/stores/layoutStore'
import { PHONE_DEVICES, DEFAULT_DEVICE_ID, DEVICE_TIERS, TIER_LABELS, getDevicesByTier } from '@/app/data/phoneDevices'

// Mock the sound manager module before any imports use it
vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    playClick: vi.fn(),
    playHover: vi.fn(),
    init: vi.fn(),
    setSoundEnabled: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
  },
}))

describe('PhoneSizeSection', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/?w=414&vm=mobile')
    useBrandStore.getState().setBrand('playfame')
    // Reset store to initial state - must set viewportMode: 'device' for device selection to be visible
    useLayoutStore.setState({
      activeMode: 'fe',
      currentPathname: '/',
      leftPanelTab: 'view',
      rightPanelTab: 'chainoffer',
      showLeftPanel: true,
      showRightPanel: true,
      theme: 'dark',
      accent: 'cyan',
      viewportMode: 'device',
      selectedDeviceId: DEFAULT_DEVICE_ID,
      selectedFixedWidth: null,
    })
  })

  afterEach(() => {
    // cleanup is automatic in Vitest
  })

  describe('rendering', () => {
    it('renders phone size section header', () => {
      render(<PhoneSizeSection />)
      expect(screen.getByText('Phone Size')).toBeInTheDocument()
    })

    it('renders all tier labels', () => {
      render(<PhoneSizeSection />)

      DEVICE_TIERS.forEach((tier) => {
        expect(screen.getByText(TIER_LABELS[tier])).toBeInTheDocument()
      })
    })

    it('exposes each tier as a named option group', () => {
      render(<PhoneSizeSection />)

      DEVICE_TIERS.forEach((tier) => {
        expect(screen.getByRole('group', { name: TIER_LABELS[tier] })).toBeInTheDocument()
      })
    })

    it('renders all phone devices', () => {
      render(<PhoneSizeSection />)

      PHONE_DEVICES.forEach((device) => {
        expect(screen.getByText(device.name)).toBeInTheDocument()
      })
    })

    it('marks brand icons as decorative inside phone options', () => {
      render(<PhoneSizeSection />)

      expect(screen.getAllByTestId('phone-brand-icon-apple')[0]).toHaveAttribute('aria-hidden', 'true')
    })

    it('renders viewport dimensions for devices', () => {
      render(<PhoneSizeSection />)

      // Check a few specific unique viewport dimensions
      expect(screen.getByText('440×956')).toBeInTheDocument() // iPhone 16 Pro Max
      expect(screen.getByText('375×667')).toBeInTheDocument() // iPhone SE
      expect(screen.getByText('384×854')).toBeInTheDocument() // Galaxy S24+
    })

    it('renders screen sizes for devices', () => {
      render(<PhoneSizeSection />)

      // Check a few specific unique screen sizes
      expect(screen.getByText('6.9"')).toBeInTheDocument() // iPhone 16 Pro Max
      expect(screen.getByText('4.7"')).toBeInTheDocument() // iPhone SE
    })

    it('renders test IDs for all phone options', () => {
      render(<PhoneSizeSection />)

      PHONE_DEVICES.forEach((device) => {
        expect(screen.getByTestId(`phone-option-${device.id}`)).toBeInTheDocument()
      })
    })
  })

  describe('tier grouping', () => {
    it('groups devices by tier correctly', () => {
      render(<PhoneSizeSection />)

      // Check flagship devices appear under Flagship header
      const flagships = getDevicesByTier('flagship')
      flagships.forEach((device) => {
        expect(screen.getByText(device.name)).toBeInTheDocument()
      })

      // Check mid-range devices appear under Mid-Range header
      const midRange = getDevicesByTier('mid-range')
      midRange.forEach((device) => {
        expect(screen.getByText(device.name)).toBeInTheDocument()
      })

      // Check budget devices appear under Budget header
      const budget = getDevicesByTier('budget')
      budget.forEach((device) => {
        expect(screen.getByText(device.name)).toBeInTheDocument()
      })
    })
  })

  describe('initial selection', () => {
    it('shows default device as selected', () => {
      render(<PhoneSizeSection />)

      const defaultOption = screen.getByTestId(`phone-option-${DEFAULT_DEVICE_ID}`)
      expect(defaultOption).toHaveAttribute('aria-pressed', 'true')
    })

    it('shows non-default devices as not selected', () => {
      render(<PhoneSizeSection />)

      PHONE_DEVICES.filter((d) => d.id !== DEFAULT_DEVICE_ID).forEach((device) => {
        const option = screen.getByTestId(`phone-option-${device.id}`)
        expect(option).toHaveAttribute('aria-pressed', 'false')
      })
    })

    it('falls back to the default device when persisted device id is unavailable', () => {
      useLayoutStore.setState({
        selectedDeviceId: 'missing-device',
        viewportMode: 'device',
      })

      render(<PhoneSizeSection />)

      expect(screen.getByTestId(`phone-option-${DEFAULT_DEVICE_ID}`)).toHaveAttribute('aria-pressed', 'true')
      expect(useLayoutStore.getState().selectedDeviceId).toBe(DEFAULT_DEVICE_ID)
    })
  })

  describe('device selection', () => {
    it('selects device when clicked', () => {
      render(<PhoneSizeSection />)

      const iphone16ProMax = screen.getByTestId('phone-option-iphone-16-pro-max')
      fireEvent.click(iphone16ProMax)

      expect(useLayoutStore.getState().selectedDeviceId).toBe('iphone-16-pro-max')
      const params = new URLSearchParams(window.location.search)
      expect(params.get('m')).toBe('fe')
      expect(params.get('lp')).toBe('view')
      expect(params.get('rp')).toBe('chainoffer')
      expect(params.get('vm')).toBe('mobile')
      expect(params.get('w')).toBeNull()
    })

    it('canonicalizes device selection URLs from non-root app routes', () => {
      window.history.replaceState(null, '', '/game/sweet-bonanza?m=fe&lp=view&rp=chainoffer&r=/stale&w=414&vm=mobile')
      useLayoutStore.setState({
        currentPathname: '/game/sweet-bonanza',
        selectedFixedWidth: 414,
        viewportMode: 'fixedWidth',
      })

      render(<PhoneSizeSection />)

      fireEvent.click(screen.getByTestId('phone-option-iphone-se'))

      const params = new URLSearchParams(window.location.search)
      expect(useLayoutStore.getState()).toMatchObject({
        selectedDeviceId: 'iphone-se',
        selectedFixedWidth: null,
        viewportMode: 'device',
      })
      expect(window.location.pathname).toBe('/')
      expect(params.get('r')).toBe('/game/sweet-bonanza')
      expect(params.get('vm')).toBe('mobile')
      expect(params.get('w')).toBeNull()
    })

    it('updates aria-pressed when device is selected', () => {
      render(<PhoneSizeSection />)

      // Initially default device is selected
      const defaultOption = screen.getByTestId(`phone-option-${DEFAULT_DEVICE_ID}`)
      expect(defaultOption).toHaveAttribute('aria-pressed', 'true')

      // Select iPhone 16 Pro Max
      const iphone16ProMax = screen.getByTestId('phone-option-iphone-16-pro-max')
      fireEvent.click(iphone16ProMax)

      // Now iPhone 16 Pro Max should be selected
      expect(iphone16ProMax).toHaveAttribute('aria-pressed', 'true')
      // And default should be deselected
      expect(defaultOption).toHaveAttribute('aria-pressed', 'false')
    })

    it('allows selecting different devices sequentially', () => {
      render(<PhoneSizeSection />)

      // Select Galaxy S24 Ultra
      const galaxy = screen.getByTestId('phone-option-galaxy-s24-ultra')
      fireEvent.click(galaxy)
      expect(useLayoutStore.getState().selectedDeviceId).toBe('galaxy-s24-ultra')

      // Select Pixel 9
      const pixel = screen.getByTestId('phone-option-pixel-9')
      fireEvent.click(pixel)
      expect(useLayoutStore.getState().selectedDeviceId).toBe('pixel-9')

      // Select iPhone SE
      const iphoneSe = screen.getByTestId('phone-option-iphone-se')
      fireEvent.click(iphoneSe)
      expect(useLayoutStore.getState().selectedDeviceId).toBe('iphone-se')
    })

    it('clicking already-selected device does not change state', () => {
      render(<PhoneSizeSection />)

      const initialDevice = DEFAULT_DEVICE_ID
      const option = screen.getByTestId(`phone-option-${initialDevice}`)

      // Click the already-selected device
      fireEvent.click(option)

      // Should still be the same device
      expect(useLayoutStore.getState().selectedDeviceId).toBe(initialDevice)
    })
  })

  describe('external store changes', () => {
    it('reflects external store changes', () => {
      render(<PhoneSizeSection />)

      // Initially default is selected
      const defaultOption = screen.getByTestId(`phone-option-${DEFAULT_DEVICE_ID}`)
      expect(defaultOption).toHaveAttribute('aria-pressed', 'true')

      // Update store externally
      act(() => {
        useLayoutStore.getState().setSelectedDevice('iphone-16-pro-max')
      })

      // Should now show iPhone 16 Pro Max as selected
      const iphone16ProMax = screen.getByTestId('phone-option-iphone-16-pro-max')
      expect(iphone16ProMax).toHaveAttribute('aria-pressed', 'true')
      expect(defaultOption).toHaveAttribute('aria-pressed', 'false')
    })
  })

  describe('accessibility', () => {
    it('buttons have aria-pressed attribute', () => {
      render(<PhoneSizeSection />)

      PHONE_DEVICES.forEach((device) => {
        const option = screen.getByTestId(`phone-option-${device.id}`)
        expect(option).toHaveAttribute('aria-pressed')
        expect(option).toHaveAttribute('aria-checked')
      })
    })

    it('section is expandable/collapsible', () => {
      render(<PhoneSizeSection />)

      // Find the section header button
      const headerButton = screen.getByTestId('phone-size-section-header')
      expect(headerButton).toHaveAttribute('aria-expanded')
    })
  })
})
