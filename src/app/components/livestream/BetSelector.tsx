/**
 * BetSelector Component
 *
 * Stepper control for selecting bet amounts in Play Together sessions.
 *
 * @module livestream/BetSelector
 */

import { useCallback, memo } from 'react'
import { m } from 'motion/react'
import { ChevronUpIcon, ChevronDownIcon } from './PlayTogetherIcons'
import type { PlayTogetherCurrency } from '@/app/types/livestream'

interface BetSelectorProps {
  value: number
  steps: number[]
  onChange: (value: number) => void
  currency: PlayTogetherCurrency
  disabled?: boolean
}

export const BetSelector = memo(function BetSelector({ value, steps, onChange, currency, disabled }: BetSelectorProps) {
  const currentIndex = steps.indexOf(value)

  const handleDecrease = useCallback(() => {
    const prev = steps[currentIndex - 1]
    if (currentIndex > 0 && prev != null) {
      onChange(prev)
    }
  }, [currentIndex, onChange, steps])

  const handleIncrease = useCallback(() => {
    const next = steps[currentIndex + 1]
    if (currentIndex < steps.length - 1 && next != null) {
      onChange(next)
    }
  }, [currentIndex, onChange, steps])

  const formatBet = (bet: number) => {
    if (currency === 'GC') {
      return bet.toLocaleString()
    }
    return bet.toFixed(2)
  }

  return (
    <div className='play-together__bet-selector'>
      <label className='play-together__selector-label'>Bet Size</label>
      <div className='play-together__stepper'>
        <m.button
          data-testid='bet-selector-decrease'
          type='button'
          className='play-together__stepper-btn'
          onClick={handleDecrease}
          disabled={disabled || currentIndex <= 0}
          aria-label='Decrease bet'
        >
          <ChevronDownIcon className='play-together__stepper-icon' />
        </m.button>
        <span className='play-together__stepper-value'>
          {formatBet(value)} {currency}
        </span>
        <m.button
          data-testid='bet-selector-increase'
          type='button'
          className='play-together__stepper-btn'
          onClick={handleIncrease}
          disabled={disabled || currentIndex >= steps.length - 1}
          aria-label='Increase bet'
        >
          <ChevronUpIcon className='play-together__stepper-icon' />
        </m.button>
      </div>
    </div>
  )
})
