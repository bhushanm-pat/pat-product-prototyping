/**
 * SimulatorControls Component
 *
 * Start/Reset buttons and validation error display.
 */

import React from 'react'
import { Button } from '@/demo-ui/components/ui/Button'
import { ErrorListBanner } from '@/demo-ui/components/ui/feedback/diagnostics/ValidationPanel'

interface SimulatorControlsProps {
  /** Whether a questline is currently active */
  isActive: boolean
  /** Handler for start button */
  onStart: () => void
  /** Handler for reset button */
  onReset: () => void
  /** Validation errors to display */
  errors: string[]
}

/**
 * Renders the Simulator Controls mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const SimulatorControls: React.FC<SimulatorControlsProps> = ({ isActive, onStart, onReset, errors }) => {
  return (
    <div className='space-y-3'>
      {/* Validation Errors */}
      <ErrorListBanner data-testid='questline-simulator-errors' errors={errors} title='Questline validation issues' />

      {/* Buttons */}
      <div className='flex gap-2'>
        {!isActive ? (
          <Button data-testid='questline-simulator-start' variant='primary' onClick={onStart} className='flex-1'>
            Start Questline
          </Button>
        ) : (
          <Button data-testid='questline-simulator-reset' variant='secondary' onClick={onReset} className='flex-1'>
            Reset
          </Button>
        )}
      </div>
    </div>
  )
}
