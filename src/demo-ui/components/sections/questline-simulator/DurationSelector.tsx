/**
 * DurationSelector Component
 *
 * Dropdown for selecting questline duration.
 */

import React, { useMemo } from 'react'
import { Select } from '@/demo-ui/components/ui/forms/Select'
import { formatDuration } from '@/demo-ui/lib/durationOptions'
import { DURATION_OPTIONS } from '@/app/questline-simulator'

interface DurationSelectorProps {
  /** Current duration in minutes */
  duration: number
  /** Handler for duration change */
  onDurationChange: (duration: number) => void
  /** Whether the selector is disabled */
  disabled?: boolean
}

/**
 * Renders the Duration Selector mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const DurationSelector: React.FC<DurationSelectorProps> = ({ duration, onDurationChange, disabled = false }) => {
  const durationOptions = useMemo(
    () =>
      DURATION_OPTIONS.map((opt) => ({
        value: String(opt),
        label: formatDuration(opt),
      })),
    [],
  )

  return (
    <Select
      label='Duration'
      value={String(duration)}
      onChange={(val) => {
        onDurationChange(Number(val))
      }}
      options={durationOptions}
      disabled={disabled}
    />
  )
}
