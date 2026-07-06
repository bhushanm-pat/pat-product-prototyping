/**
 * SimulatorControls Component
 *
 * Control buttons and error display for random reward simulator.
 */

import React from 'react'
import { Button } from '@/demo-ui/components/ui/Button'
import { ErrorListBanner } from '@/demo-ui/components/ui/feedback/diagnostics/ValidationPanel'

interface SimulatorControlsProps {
  /** Callback to add a new reward */
  onAdd: () => void
  /** List of validation errors */
  errors: string[]
  /** Disable add action while another preview state owns the phone surface. */
  disabled?: boolean
}

/**
 * Renders the Simulator Controls mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const SimulatorControls: React.FC<SimulatorControlsProps> = ({ onAdd, errors, disabled = false }) => {
  return (
    <div className='space-y-3'>
      {/* Error Display */}
      <ErrorListBanner data-testid='randomreward-simulator-errors' errors={errors} title='Reward validation issues' />

      {/* Add Button */}
      <Button
        variant='primary'
        onClick={onAdd}
        disabled={disabled}
        className='w-full'
        data-testid='add-random-reward-btn'
      >
        Add Reward
      </Button>
    </div>
  )
}
