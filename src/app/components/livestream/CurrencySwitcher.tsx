/**
 * CurrencySwitcher Component
 *
 * Toggle between GC and SC currency in Play Together sessions.
 *
 * @module livestream/CurrencySwitcher
 */

import { memo } from 'react'
import { m } from 'motion/react'
import { cn } from '@/app/utils/cn'
import { CoinGCIcon, CoinSCIcon } from './PlayTogetherIcons'
import type { PlayTogetherCurrency } from '@/app/types/livestream'

interface CurrencySwitcherProps {
  currency: PlayTogetherCurrency
  onCurrencyChange: (currency: PlayTogetherCurrency) => void
  disabled?: boolean
}

export const CurrencySwitcher = memo(function CurrencySwitcher({
  currency,
  onCurrencyChange,
  disabled,
}: CurrencySwitcherProps) {
  return (
    <div className='play-together__currency-switcher'>
      <m.button
        data-testid='currency-switcher-currency-change'
        type='button'
        className={cn('play-together__currency-btn', currency === 'GC' && 'play-together__currency-btn--active')}
        onClick={() => {
          onCurrencyChange('GC')
        }}
        disabled={disabled}
        aria-pressed={currency === 'GC'}
      >
        <CoinGCIcon className='play-together__currency-icon' />
        <span>GC</span>
      </m.button>
      <m.button
        data-testid='currency-switcher-currency-change-2'
        type='button'
        className={cn('play-together__currency-btn', currency === 'SC' && 'play-together__currency-btn--active')}
        onClick={() => {
          onCurrencyChange('SC')
        }}
        disabled={disabled}
        aria-pressed={currency === 'SC'}
      >
        <CoinSCIcon className='play-together__currency-icon' />
        <span>SC</span>
      </m.button>
    </div>
  )
})
