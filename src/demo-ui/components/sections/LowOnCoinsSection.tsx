/**
 * LowOnCoinsSection Component
 *
 * Controls for testing the Low On Funds dialog in the PlayFame mock.
 */

import React from 'react'
import { useDialogActions, useUIStore } from '@/app/stores/core/useUIStore'
import { useWalletActions, useWalletBalance } from '@/app/stores/core/useWalletStore'
import { Button } from '../ui/Button'
import { Section } from './Section'

/**
 * LowOnCoinsSection - Section for triggering the Low On Funds popup.
 *
 * @returns Section with toggle button for Low On Funds dialog
 */
export const LowOnCoinsSection: React.FC = () => {
  const isOpen = useUIStore((state) => state.dialogs.lowOnFunds)
  const { sc } = useWalletBalance()
  const { openDialog, toggleDialog } = useDialogActions()
  const { setSC } = useWalletActions()
  const emptyScPopupActive = sc === 0 && isOpen

  return (
    <Section title='Low on coins' defaultOpen={true} data-testid='low-on-coins-section'>
      <div className='grid gap-2'>
        <Button
          ariaLabel={`${isOpen ? 'Hide' : 'Show'} low funds popup`}
          aria-pressed={isOpen}
          variant='primary'
          className='w-full'
          onClick={() => {
            toggleDialog('lowOnFunds')
          }}
          data-testid='toggle-low-on-funds-btn'
        >
          {isOpen ? 'Hide popup' : 'Show popup'}
        </Button>
        <Button
          ariaLabel='Set SC to zero and show low funds popup'
          data-testid='low-on-coins-empty-sc-show'
          onClick={() => {
            setSC(0)
            openDialog('lowOnFunds')
          }}
          variant='secondary'
          className='w-full'
          disabled={emptyScPopupActive}
        >
          Empty SC + show
        </Button>
      </div>
    </Section>
  )
}
