/**
 * RoundsSelector Component
 *
 * Stepper control for selecting round count in Play Together sessions.
 *
 * @module livestream/RoundsSelector
 */

import { useMemo, useCallback, memo } from 'react'
import { m } from 'motion/react'
import { ChevronUpIcon, ChevronDownIcon } from './PlayTogetherIcons'
import { DEFAULT_ROUND_OPTIONS } from '@/app/types/livestream'

interface RoundsSelectorProps {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
}

export const RoundsSelector = memo(function RoundsSelector({ value, onChange, disabled }: RoundsSelectorProps) {
  const roundOptions = DEFAULT_ROUND_OPTIONS

  const currentIndex = useMemo(() => {
    const idx = roundOptions.indexOf(value as (typeof roundOptions)[number])
    return idx >= 0 ? idx : 0
  }, [value, roundOptions])

  const handleDecrease = useCallback(() => {
    const prev = roundOptions[currentIndex - 1]
    if (currentIndex > 0 && prev != null) {
      onChange(prev)
    }
  }, [currentIndex, onChange, roundOptions])

  const handleIncrease = useCallback(() => {
    const next = roundOptions[currentIndex + 1]
    if (currentIndex < roundOptions.length - 1 && next != null) {
      onChange(next)
    }
  }, [currentIndex, onChange, roundOptions])

  const formatRounds = (rounds: number) => {
    if (rounds === 999) return '\u221E'
    return rounds.toString()
  }

  return (
    <div className='play-together__rounds-selector'>
      <label className='play-together__selector-label'>Rounds</label>
      <div className='play-together__stepper'>
        <m.button
          data-testid='rounds-selector-decrease'
          type='button'
          className='play-together__stepper-btn'
          onClick={handleDecrease}
          disabled={disabled || currentIndex <= 0}
          aria-label='Decrease rounds'
        >
          <ChevronDownIcon className='play-together__stepper-icon' />
        </m.button>
        <span className='play-together__stepper-value'>{formatRounds(value)}</span>
        <m.button
          data-testid='rounds-selector-increase'
          type='button'
          className='play-together__stepper-btn'
          onClick={handleIncrease}
          disabled={disabled || currentIndex >= roundOptions.length - 1}
          aria-label='Increase rounds'
        >
          <ChevronUpIcon className='play-together__stepper-icon' />
        </m.button>
      </div>
    </div>
  )
})
