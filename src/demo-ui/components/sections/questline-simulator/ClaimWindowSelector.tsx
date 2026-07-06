/**
 * ClaimWindowSelector
 *
 * UI component for selecting the claim window grace period.
 */

import { useMemo } from 'react'
import { ToggleGroup } from '@/demo-ui/components/ui/forms/ToggleGroup'
import { CLAIM_WINDOW_OPTIONS } from '@/app/questline-simulator'

interface ClaimWindowSelectorProps {
  value: number
  onChange: (minutes: number) => void
  disabled?: boolean
}

/**
 * Formats duration in minutes to human-readable string
 * @param minutes - Duration in minutes (can be fractional)
 * @returns Formatted string like "30 sec", "5 min", "24h", "3 days"
 */
function formatDuration(minutes: number): string {
  if (minutes === 0) {
    return 'None'
  }
  if (minutes < 1) {
    return `${String(Math.round(minutes * 60))} sec`
  }
  if (minutes < 60) {
    return `${String(minutes)} min`
  }
  if (minutes < 1440) {
    return `${String(Math.round(minutes / 60))}h`
  }
  const days = Math.round(minutes / 1440)
  return days === 1 ? '1 day' : `${String(days)} days`
}

/**
 * Renders the Claim Window Selector mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function ClaimWindowSelector({ value, onChange, disabled }: ClaimWindowSelectorProps) {
  const claimWindowOptions = useMemo(
    () =>
      CLAIM_WINDOW_OPTIONS.map((minutes) => ({
        value: String(minutes),
        label: formatDuration(minutes),
      })),
    [],
  )

  return (
    <div>
      <label className='mb-2 block text-xs font-medium text-text-secondary uppercase tracking-wider'>
        Claim Window
      </label>
      <ToggleGroup
        ariaLabel='Claim window'
        options={claimWindowOptions}
        value={String(value)}
        onChange={(val) => {
          onChange(Number(val))
        }}
        disabled={disabled}
      />
      <p className='mt-1 text-xs text-text-tertiary'>Grace period to claim rewards after time expires</p>
    </div>
  )
}
