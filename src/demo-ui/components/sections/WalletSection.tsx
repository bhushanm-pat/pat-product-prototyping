/**
 * WalletSection Component
 * Controls for the wallet balances in the PlayFame mock.
 */

import { useWalletActions, useWalletBalance } from '@/app/stores/core/useWalletStore'
import React from 'react'
import { Button } from '../ui/Button'
import { NumberInput } from '../ui/forms/NumberInput'
import { Section } from './Section'

const WALLET_PRESETS = [
  { id: 'default', label: 'Default', gc: 10000, sc: 1000 },
  { id: 'low-sc', label: 'Low SC', gc: 10000, sc: 5 },
  { id: 'empty-sc', label: 'Empty SC', gc: 10000, sc: 0 },
  { id: 'high-roller', label: 'High Roller', gc: 2500000, sc: 25000 },
] as const

/**
 * Renders the Wallet Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const WalletSection: React.FC = () => {
  const { gc, sc } = useWalletBalance()
  const { setGC, setSC } = useWalletActions()

  return (
    <Section title='Wallet' defaultOpen={true} data-testid='wallet-section'>
      <div className='space-y-4'>
        <NumberInput
          label='GOLD COINS'
          value={gc}
          onChange={(val) => {
            setGC(val)
          }}
          min={0}
          precision={0}
        />

        <NumberInput
          label='SWEEPSTAKE COINS'
          value={sc}
          onChange={(val) => {
            setSC(val)
          }}
          min={0}
          step={0.01}
          precision={2}
        />

        <div className='space-y-2'>
          <div className='text-[10px] font-medium text-text-tertiary uppercase tracking-wider'>Quick Wallet States</div>
          <div aria-label='Quick wallet states' className='grid grid-cols-2 gap-2' role='group'>
            {WALLET_PRESETS.map((preset) => {
              const isActive = gc === preset.gc && sc === preset.sc
              return (
                <Button
                  aria-pressed={isActive}
                  data-testid={`wallet-section-preset-${preset.id}`}
                  key={preset.id}
                  onClick={() => {
                    setGC(preset.gc)
                    setSC(preset.sc)
                  }}
                  size='sm'
                  variant={isActive ? 'primary' : 'secondary'}
                >
                  {preset.label}
                </Button>
              )
            })}
          </div>
        </div>

        <Button
          ariaLabel='Add 1,000 SC'
          data-testid='wallet-section-add-sc'
          onClick={() => {
            setSC(sc + 1000)
          }}
          variant='secondary'
          className='w-full'
        >
          +1K SC
        </Button>
      </div>
    </Section>
  )
}
