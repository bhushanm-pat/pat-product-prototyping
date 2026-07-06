/**
 * PhoneSizeSection Component
 *
 * Displays phone device options grouped by market tier for viewport simulation.
 * Users can select a device to resize the PlayFame container to match that
 * device's aspect ratio.
 *
 * @remarks
 * - Devices are grouped into flagship, mid-range, and budget tiers
 * - Selection is persisted via the layoutStore
 * - Uses configuration from phoneDevices.ts (no hardcoded conditionals)
 */

import React from 'react'
import { LayoutGroup } from 'motion/react'
import { useShallow } from 'zustand/react/shallow'
import { Section } from './Section'
import { OptionCard } from '../ui/forms/OptionCard'
import { useLayoutStore } from '@/stores/layoutStore'
import { syncCurrentDemoShareUrl } from '@/demo-ui/lib/currentShareUrl'
import {
  DEFAULT_DEVICE_ID,
  getDevicesByTier,
  DEVICE_TIERS,
  PHONE_DEVICES,
  TIER_LABELS,
  type PhoneDevice,
  type DeviceBrand,
} from '@/app/data/phoneDevices'

/**
 * Brand icon component - renders manufacturer logo
 */
const BrandIcon: React.FC<{ brand: DeviceBrand; isSelected?: boolean }> = ({ brand, isSelected = false }) => {
  const iconClass = `w-3 h-3 ${isSelected ? 'text-accent' : 'text-[var(--text-tertiary)]'}`

  switch (brand) {
    case 'apple':
      return (
        <svg
          aria-hidden='true'
          className={iconClass}
          data-testid='phone-brand-icon-apple'
          viewBox='0 0 24 24'
          fill='currentColor'
        >
          <path d='M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z' />
        </svg>
      )
    case 'samsung':
      return (
        <svg
          aria-hidden='true'
          className={iconClass}
          data-testid='phone-brand-icon-samsung'
          viewBox='0 0 24 24'
          fill='currentColor'
        >
          <path d='M5.5 9.3c-.2 0-.4.1-.5.2-.1.1-.2.3-.2.5v4c0 .2.1.4.2.5.1.1.3.2.5.2h2.3c.4 0 .7-.3.7-.7v-.6c0-.2-.1-.4-.2-.5-.1-.1-.3-.2-.5-.2H6.2v-.7h1.6c.4 0 .7-.3.7-.7v-.6c0-.4-.3-.7-.7-.7H5.5zm4.8 0c-.2 0-.4.1-.5.2-.1.1-.2.3-.2.5v4c0 .2.1.4.2.5.1.1.3.2.5.2h.7c.2 0 .4-.1.5-.2.1-.1.2-.3.2-.5v-1.3l1.6 1.8c.1.1.3.2.5.2h.9c.3 0 .5-.2.5-.5 0-.1 0-.2-.1-.3l-1.8-2 1.7-1.8c.1-.1.1-.2.1-.3 0-.3-.2-.5-.5-.5h-.9c-.2 0-.3.1-.5.2l-1.5 1.6V10c0-.2-.1-.4-.2-.5-.1-.1-.3-.2-.5-.2h-.7zm5.5 0c-.2 0-.4.1-.5.2-.1.1-.2.3-.2.5v4c0 .2.1.4.2.5.1.1.3.2.5.2h.7c.2 0 .4-.1.5-.2.1-.1.2-.3.2-.5v-4c0-.2-.1-.4-.2-.5-.1-.1-.3-.2-.5-.2h-.7zm2.9 0c-.2 0-.4.1-.5.2-.1.1-.2.3-.2.5v4c0 .2.1.4.2.5.1.1.3.2.5.2h.7c.2 0 .4-.1.5-.2.1-.1.2-.3.2-.5v-1.2h1.1c.4 0 .7-.3.7-.7v-.5c0-.4-.3-.7-.7-.7h-1.1V10h1.5c.4 0 .7-.3.7-.7 0-.4-.3-.7-.7-.7h-2.9z' />
        </svg>
      )
    case 'google':
      return (
        <svg
          aria-hidden='true'
          className={iconClass}
          data-testid='phone-brand-icon-google'
          viewBox='0 0 24 24'
          fill='currentColor'
        >
          <path d='M12.545 10.239v3.821h5.445c-.712 2.315-2.647 3.972-5.445 3.972-3.332 0-6.033-2.701-6.033-6.032s2.701-6.032 6.033-6.032c1.498 0 2.866.549 3.921 1.453l2.814-2.814C17.503 2.988 15.139 2 12.545 2 7.021 2 2.543 6.477 2.543 12s4.478 10 10.002 10c8.396 0 10.249-7.85 9.426-11.748l-9.426-.013z' />
        </svg>
      )
    default:
      return (
        <svg
          aria-hidden='true'
          className={iconClass}
          data-testid='phone-brand-icon-generic'
          viewBox='0 0 24 24'
          fill='currentColor'
        >
          <path d='M17 1.01L7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14z' />
        </svg>
      )
  }
}

/**
 * Format device description with dimensions and screen size
 */
const formatDeviceDescription = (device: PhoneDevice): React.ReactNode => (
  <>
    <span className='tabular-nums'>
      {device.viewport.width}×{device.viewport.height}
    </span>
    <span className='mx-1'>·</span>
    <span>{device.screenSize}</span>
  </>
)

/**
 * PhoneSizeSection Component
 */
export const PhoneSizeSection: React.FC = () => {
  const layoutId = React.useId()
  const { viewportMode, selectedDeviceId, setSelectedDevice } = useLayoutStore(
    useShallow((state) => ({
      viewportMode: state.viewportMode,
      selectedDeviceId: state.selectedDeviceId,
      setSelectedDevice: state.setSelectedDevice,
    })),
  )
  const selectedDeviceExists = PHONE_DEVICES.some((device) => device.id === selectedDeviceId)
  const activeDeviceId = selectedDeviceExists ? selectedDeviceId : DEFAULT_DEVICE_ID

  React.useEffect(() => {
    if (viewportMode === 'device' && !selectedDeviceExists) {
      setSelectedDevice(DEFAULT_DEVICE_ID)
    }
  }, [selectedDeviceExists, setSelectedDevice, viewportMode])

  return (
    <Section title='Phone Size' defaultOpen={true} data-testid='phone-size-section'>
      <LayoutGroup id={layoutId}>
        <div className='space-y-4' role='radiogroup' aria-label='Phone size'>
          {DEVICE_TIERS.map((tier) => {
            const devices = getDevicesByTier(tier)
            if (devices.length === 0) return null
            const tierLabelId = `phone-tier-${tier}-label`

            return (
              <div key={tier} role='group' aria-labelledby={tierLabelId}>
                <span
                  className='mb-2 block text-[10px] font-bold uppercase tracking-widest text-[var(--text-tertiary)]'
                  id={tierLabelId}
                >
                  {TIER_LABELS[tier]}
                </span>
                <div className='grid grid-cols-2 gap-2'>
                  {devices.map((device) => {
                    const isSelected = viewportMode === 'device' && activeDeviceId === device.id
                    return (
                      <OptionCard
                        key={device.id}
                        label={device.name}
                        description={formatDeviceDescription(device)}
                        icon={<BrandIcon brand={device.brand} isSelected={isSelected} />}
                        isSelected={isSelected}
                        onSelect={() => {
                          setSelectedDevice(device.id)
                          syncCurrentDemoShareUrl()
                        }}
                        layoutId={layoutId}
                        layoutPrefix='phone'
                        data-testid={`phone-option-${device.id}`}
                      />
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </LayoutGroup>
    </Section>
  )
}
