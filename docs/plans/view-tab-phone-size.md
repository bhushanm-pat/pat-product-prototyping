# Implementation Plan: View Tab with Phone Size Section

## Overview

Add a new "View" tab in the left editor panel that contains a "Phone Size" section, allowing users to select from popular 2025 smartphone viewport sizes. Selecting a phone resizes the PlayFame mock container to match the device's aspect ratio while filling available height.

## Research Summary

### Phone Viewport Data (CSS Pixels) - 2025 Market Leaders

**Flagship Devices:**
| Device | Brand | Viewport | Screen | Year |
|--------|-------|----------|--------|------|
| iPhone 16 Pro Max | Apple | 440×956 | 6.9" | 2024 |
| iPhone 16 Pro | Apple | 402×874 | 6.3" | 2024 |
| Galaxy S24 Ultra | Samsung | 412×915 | 6.8" | 2024 |
| Pixel 9 | Google | 412×915 | 6.3" | 2024 |

**Mid-Range Devices:**
| Device | Brand | Viewport | Screen | Year |
|--------|-------|----------|--------|------|
| iPhone 16 | Apple | 393×852 | 6.1" | 2024 |
| iPhone 15 | Apple | 393×852 | 6.1" | 2023 |
| Galaxy S24 | Samsung | 360×780 | 6.2" | 2024 |
| Pixel 8 | Google | 412×915 | 6.2" | 2023 |

**Budget Devices:**
| Device | Brand | Viewport | Screen | Year |
|--------|-------|----------|--------|------|
| iPhone SE | Apple | 375×667 | 4.7" | 2022 |
| Generic HD+ | - | 360×780 | 6.0" | - |
| Generic FHD+ | - | 360×800 | 6.5" | - |

**Sources:**
- [YesViz iPhone Viewports](https://yesviz.com/iphones.php)
- [Screen Size Checker - Android Viewports](https://screensizechecker.com/devices/android-viewport-sizes)
- [Kobiton - Mobile Testing Resolutions 2025](https://kobiton.com/blog/common-screen-resolutions-for-mobile-testing-in-2025/)

---

## Architecture

### Design Principles

1. **Configuration-Driven**: All phone data in a single config file - no hardcoded if-then-else cascades
2. **Store-Driven State**: Device selection persisted in Zustand layoutStore
3. **Calculation Colocated**: Width calculation happens in PlayFameContainer
4. **Modern CSS**: Uses `aspect-ratio` property for proportions

### Container Sizing Algorithm

```
Given:
- availableHeight = windowHeight - TOP_BAR_OFFSET (72px)
- aspectRatio = device.viewport.width / device.viewport.height

Calculate:
- calculatedWidth = availableHeight × aspectRatio
- containerWidth = min(calculatedWidth, device.viewport.width)
```

The container always fills available height; width scales proportionally but is capped at the device's actual viewport width.

---

## File Changes

### New Files

#### 1. `src/playfame/data/phoneDevices.ts`

Phone device configuration with TypeScript types:

```typescript
export type DeviceBrand = 'apple' | 'samsung' | 'google' | 'other'
export type DeviceTier = 'flagship' | 'mid-range' | 'budget'

export interface PhoneDevice {
  id: string
  name: string
  brand: DeviceBrand
  tier: DeviceTier
  viewport: {
    width: number   // CSS pixels
    height: number  // CSS pixels
  }
  screenSize: string  // Display size, e.g., "6.7""
  year: number
}

export const PHONE_DEVICES: PhoneDevice[] = [
  // Flagship
  { id: 'iphone-16-pro-max', name: 'iPhone 16 Pro Max', brand: 'apple', tier: 'flagship', viewport: { width: 440, height: 956 }, screenSize: '6.9"', year: 2024 },
  { id: 'iphone-16-pro', name: 'iPhone 16 Pro', brand: 'apple', tier: 'flagship', viewport: { width: 402, height: 874 }, screenSize: '6.3"', year: 2024 },
  { id: 'galaxy-s24-ultra', name: 'Galaxy S24 Ultra', brand: 'samsung', tier: 'flagship', viewport: { width: 412, height: 915 }, screenSize: '6.8"', year: 2024 },
  { id: 'pixel-9', name: 'Pixel 9', brand: 'google', tier: 'flagship', viewport: { width: 412, height: 915 }, screenSize: '6.3"', year: 2024 },

  // Mid-Range
  { id: 'iphone-16', name: 'iPhone 16', brand: 'apple', tier: 'mid-range', viewport: { width: 393, height: 852 }, screenSize: '6.1"', year: 2024 },
  { id: 'iphone-15', name: 'iPhone 15', brand: 'apple', tier: 'mid-range', viewport: { width: 393, height: 852 }, screenSize: '6.1"', year: 2023 },
  { id: 'galaxy-s24', name: 'Galaxy S24', brand: 'samsung', tier: 'mid-range', viewport: { width: 360, height: 780 }, screenSize: '6.2"', year: 2024 },
  { id: 'pixel-8', name: 'Pixel 8', brand: 'google', tier: 'mid-range', viewport: { width: 412, height: 915 }, screenSize: '6.2"', year: 2023 },

  // Budget
  { id: 'iphone-se', name: 'iPhone SE', brand: 'apple', tier: 'budget', viewport: { width: 375, height: 667 }, screenSize: '4.7"', year: 2022 },
  { id: 'generic-hd', name: 'Generic HD+', brand: 'other', tier: 'budget', viewport: { width: 360, height: 780 }, screenSize: '6.0"', year: 2024 },
  { id: 'generic-fhd', name: 'Generic FHD+', brand: 'other', tier: 'budget', viewport: { width: 360, height: 800 }, screenSize: '6.5"', year: 2024 },
]

// Helper functions
export function getDeviceById(id: string): PhoneDevice | undefined {
  return PHONE_DEVICES.find(d => d.id === id)
}

export function getDevicesByTier(tier: DeviceTier): PhoneDevice[] {
  return PHONE_DEVICES.filter(d => d.tier === tier)
}

export function getDevicesByBrand(brand: DeviceBrand): PhoneDevice[] {
  return PHONE_DEVICES.filter(d => d.brand === brand)
}

// Default device (iPhone 16 - most common mid-range)
export const DEFAULT_DEVICE_ID = 'iphone-16'
```

#### 2. `src/demo-ui/components/sections/PhoneSizeSection.tsx`

Section component with phone selection grid:

```typescript
/**
 * PhoneSizeSection Component
 * Displays phone device options grouped by tier for viewport selection.
 */

import React from 'react'
import { useShallow } from 'zustand/react/shallow'
import { Section } from './Section'
import { useLayoutStore } from '../../stores/layoutStore'
import { PHONE_DEVICES, getDevicesByTier, type PhoneDevice, type DeviceTier } from '@/playfame/data/phoneDevices'

// Brand icons as inline SVGs
const BrandIcon: React.FC<{ brand: PhoneDevice['brand'] }> = ({ brand }) => {
  // SVG icons for each brand
}

const PhoneOption: React.FC<{
  device: PhoneDevice
  isSelected: boolean
  onSelect: () => void
}> = ({ device, isSelected, onSelect }) => {
  // Individual phone option button with device info
}

export const PhoneSizeSection: React.FC = () => {
  const { selectedDeviceId, setSelectedDevice } = useLayoutStore(
    useShallow((state) => ({
      selectedDeviceId: state.selectedDeviceId,
      setSelectedDevice: state.setSelectedDevice,
    }))
  )

  const tiers: DeviceTier[] = ['flagship', 'mid-range', 'budget']

  return (
    <Section title="Phone Size" defaultOpen={true}>
      <div className="space-y-4">
        {tiers.map(tier => (
          <div key={tier}>
            <label className="block text-[10px] uppercase tracking-widest text-[var(--text-secondary)] mb-2">
              {tier.replace('-', ' ')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {getDevicesByTier(tier).map(device => (
                <PhoneOption
                  key={device.id}
                  device={device}
                  isSelected={selectedDeviceId === device.id}
                  onSelect={() => setSelectedDevice(device.id)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}
```

#### 3. `src/demo-ui/components/sections/ViewTab.tsx`

Container component for the View tab content:

```typescript
/**
 * ViewTab Component
 * Container for View-related sections (Phone Size, etc.)
 */

import React from 'react'
import { PhoneSizeSection } from './PhoneSizeSection'

export const ViewTab: React.FC = () => {
  return (
    <div className="h-full">
      <PhoneSizeSection />
      {/* Future sections: Orientation, Safe Areas, etc. */}
    </div>
  )
}
```

---

### Modified Files

#### 4. `src/demo-ui/stores/layoutStore.ts`

Add device selection state:

```typescript
export interface LayoutStore {
  // Existing...
  showLeftPanel: boolean
  showRightPanel: boolean
  theme: 'dark' | 'light'
  accent: 'cyan' | 'green' | 'magenta' | 'orange' | 'blue' | 'violet' | 'red'

  // NEW: Device selection
  selectedDeviceId: string

  // Existing actions...
  toggleLeftPanel: () => void
  toggleRightPanel: () => void
  setLeftPanel: (show: boolean) => void
  setRightPanel: (show: boolean) => void
  setTheme: (theme: 'dark' | 'light') => void
  setAccent: (accent: LayoutStore['accent']) => void

  // NEW: Device action
  setSelectedDevice: (deviceId: string) => void
}

// In create():
selectedDeviceId: 'iphone-16',  // Default to common mid-range device
setSelectedDevice: (deviceId) => set({ selectedDeviceId: deviceId }),
```

#### 5. `src/demo-ui/components/layout/EditorLeftPanel.tsx`

Add View tab:

```typescript
import { ViewTab } from '../sections/ViewTab'

// In component:
const tabs: Tab[] = [
  {
    id: 'animations',
    label: 'Animations',
    content: <RevealAnimationsSection />,
  },
  {
    id: 'view',
    label: 'View',
    content: <ViewTab />,
  },
]
```

#### 6. `src/playfame/components/layout/PlayFameContainer.tsx`

Implement dynamic sizing:

```typescript
import { useShallow } from 'zustand/react/shallow'
import { useLayoutStore } from '@/demo-ui/stores/layoutStore'
import { getDeviceById, DEFAULT_DEVICE_ID } from '@/playfame/data/phoneDevices'

export function PlayFameContainer({ children }: PlayFameContainerProps) {
  const selectedDeviceId = useLayoutStore((state) => state.selectedDeviceId)
  const device = getDeviceById(selectedDeviceId) ?? getDeviceById(DEFAULT_DEVICE_ID)!

  // Calculate aspect ratio for CSS
  const aspectRatio = device.viewport.width / device.viewport.height

  return (
    <div
      className="playfame-container relative w-full flex justify-center"
      style={{
        marginTop: TOP_BAR_OFFSET,
        height: `calc(100% - ${TOP_BAR_OFFSET}px)`,
      }}
      data-playfame-root
      data-playfame
    >
      <div
        className="playfame-viewport relative h-full overflow-hidden bg-surface-base shadow-2xl"
        style={{
          aspectRatio: `${device.viewport.width} / ${device.viewport.height}`,
          maxWidth: device.viewport.width,
          contain: 'layout style paint',
          isolation: 'isolate',
        }}
      >
        <PortalProvider>{children}</PortalProvider>
      </div>
    </div>
  )
}
```

---

## Testing Plan

### Unit Tests

1. **Phone Device Config Tests** (`src/tests/phoneDevices.test.ts`)
   - All devices have valid viewport dimensions (positive integers)
   - All device IDs are unique
   - getDeviceById returns correct device
   - getDevicesByTier returns correct groupings
   - DEFAULT_DEVICE_ID exists in config

2. **Container Width Calculation Tests** (`src/tests/PlayFameContainer.test.tsx`)
   - Calculates correct aspect ratio for each device
   - Width never exceeds device viewport width
   - Height fills available space

3. **PhoneSizeSection Component Tests** (`src/tests/PhoneSizeSection.test.tsx`)
   - Renders all tier groups
   - Renders all devices
   - Selection state updates on click
   - Selected device shows visual indicator

### Integration Tests

4. **Device Selection Flow** (`src/tests/integration/deviceSelection.test.tsx`)
   - Selecting device updates store
   - Store change triggers container resize
   - Selection persists across page reload (localStorage)

---

## Implementation Order

1. Create `src/playfame/data/phoneDevices.ts` (configuration)
2. Extend `src/demo-ui/stores/layoutStore.ts` (state)
3. Create `src/demo-ui/components/sections/PhoneSizeSection.tsx` (UI)
4. Create `src/demo-ui/components/sections/ViewTab.tsx` (container)
5. Update `src/demo-ui/components/layout/EditorLeftPanel.tsx` (add tab)
6. Update `src/playfame/components/layout/PlayFameContainer.tsx` (dynamic sizing)
7. Write tests for all new functionality

---

## Visual Design Notes

### PhoneOption Button States

```
┌─────────────────────────┐
│ [icon] iPhone 16 Pro    │  ← Device name
│        440 × 956        │  ← Viewport dims (subtle)
└─────────────────────────┘

Default:  bg-[var(--bg-hover)], border-[var(--border-subtle)]
Hover:    bg-[var(--bg-active)], border-[var(--border-default)]
Selected: bg-accent/10, border-accent, shadow-[0_0_8px_var(--color-accent)]
```

### Section Layout

```
┌─ Phone Size ─────────────────┐
│                              │
│ FLAGSHIP                     │
│ ┌──────────┐ ┌──────────┐   │
│ │ iPhone   │ │ Galaxy   │   │
│ │ 16 Pro   │ │ S24 Ultra│   │
│ └──────────┘ └──────────┘   │
│ ┌──────────┐ ┌──────────┐   │
│ │ Pixel 9  │ │ iPhone   │   │
│ │          │ │ 16 Pro M │   │
│ └──────────┘ └──────────┘   │
│                              │
│ MID-RANGE                    │
│ ...                          │
│                              │
│ BUDGET                       │
│ ...                          │
└──────────────────────────────┘
```

---

## Future Enhancements (Out of Scope)

- Orientation toggle (portrait/landscape)
- Safe area visualization
- Custom viewport input
- Device frame overlay
- Foldable device simulation
