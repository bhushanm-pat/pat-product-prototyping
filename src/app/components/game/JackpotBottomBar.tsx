/**
 * JackpotBottomBar
 *
 * Bottom bar showing jackpot amounts during gameplay.
 * Cycles through jackpot tiers (Mini, Minor, Major, Grand) with rolling counter animation.
 *
 * Native reference:
 * - GC background: linear-gradient(315.58deg, #512a00 1.45%, #201000 99.37%)
 * - SC background: linear-gradient(315.12deg, #101d42 2.35%, #0d1317 99.77%)
 * - Height: 40px (jackpotBottomBarHeight)
 * - Tier colors: mini=#9d57f7, minor=#78d2fa, major=#88fd90, grand=#ec5f59
 *
 * @see native/playfame-app/src/screens/GameScreen/components/GameScreenWrapper/components/JackpotBottomBar
 * @see frontend/b2-jackpota-ui/src/containers/JackpotBottomBar/components/styles.module.scss
 */

import { useState, useEffect, useCallback } from 'react'
import { Info, ChevronDown } from 'lucide-react'
import { formatCurrency } from '@/app/utils/formatUtils'
import { m as MotionEl } from 'motion/react'
import { sx } from '@/shared/utils/sx'

/** Jackpot tier configuration */
type JackpotTier = 'mini' | 'minor' | 'major' | 'grand'

interface JackpotTotal {
  code: JackpotTier
  amount: number
  prevAmount: number
}

interface JackpotBottomBarProps {
  /** Currency type - 'GC' or 'SC' */
  currency?: 'GC' | 'SC'
  /** Whether to show the bar */
  visible?: boolean
  /** Handler for info button click */
  onInfoClick?: () => void
}

/**
 * Mock jackpot totals for demonstration
 * In real app, these come from the jackpots Redux store
 */
const MOCK_JACKPOT_TOTALS: Record<'GC' | 'SC', JackpotTotal[]> = {
  GC: [
    { code: 'mini', amount: 12500, prevAmount: 12400 },
    { code: 'minor', amount: 125000, prevAmount: 124500 },
    { code: 'major', amount: 1250000, prevAmount: 1240000 },
    { code: 'grand', amount: 125000000, prevAmount: 124500000 },
  ],
  SC: [
    { code: 'mini', amount: 5.5, prevAmount: 5.45 },
    { code: 'minor', amount: 55.0, prevAmount: 54.5 },
    { code: 'major', amount: 550.0, prevAmount: 545.0 },
    { code: 'grand', amount: 5500.0, prevAmount: 5450.0 },
  ],
}

/**
 * Jackpot tier colors from native utils/jackpots.ts
 */
const JACKPOT_COLORS: Record<JackpotTier, string> = {
  mini: 'var(--color-jackpot-mini)', // #9d57f7 - purple
  minor: 'var(--color-jackpot-minor)', // #78d2fa - cyan
  major: 'var(--color-jackpot-major)', // #88fd90 - green
  grand: 'var(--color-jackpot-grand)', // #ec5f59 - red/coral
}

/**
 * Jackpot tier names - native uses uppercase for GRAND
 */
const JACKPOT_NAMES: Record<'GC' | 'SC', Record<JackpotTier, string>> = {
  GC: {
    mini: 'GC Mini',
    minor: 'GC Minor',
    major: 'GC Major',
    grand: 'GC GRAND',
  },
  SC: {
    mini: 'SC Mini',
    minor: 'SC Minor',
    major: 'SC Major',
    grand: 'SC GRAND',
  },
}

/**
 * Currency-specific background gradients from native styles.
 * Uses CSS custom properties from tokens.css for theme consistency.
 */
const CURRENCY_BACKGROUNDS: Record<'GC' | 'SC', string> = {
  GC: 'var(--gradient-jackpot-gc)',
  SC: 'var(--gradient-jackpot-sc)',
}

/**
 * Renders the Jackpot Bottom Bar mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function JackpotBottomBar({ currency = 'GC', visible = true, onInfoClick }: JackpotBottomBarProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [displayAmount, setDisplayAmount] = useState(0)
  const jackpotTotals = MOCK_JACKPOT_TOTALS[currency]

  // Cycle through jackpot tiers every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % jackpotTotals.length)
    }, 4000)
    return () => {
      clearInterval(interval)
    }
  }, [jackpotTotals.length])

  // Animate the amount counter
  useEffect(() => {
    const current = jackpotTotals[currentIndex]
    if (current) setDisplayAmount(current.amount)
  }, [currentIndex, jackpotTotals])

  const handleNextTier = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % jackpotTotals.length)
  }, [jackpotTotals.length])

  if (!visible) return null

  const currentJackpot = jackpotTotals[currentIndex]
  if (!currentJackpot) return null
  const tierColor = JACKPOT_COLORS[currentJackpot.code]
  const tierName = JACKPOT_NAMES[currency][currentJackpot.code]
  const isGrand = currentJackpot.code === 'grand'

  return (
    <div
      className='jackpot-bar absolute bottom-0 left-0 right-0 flex items-center overflow-hidden z-10'
      style={sx({
        height: '40px', // Native: jackpotBottomBarHeight = 40
      })}
    >
      {/* Jackpot Content - full width with currency-specific gradient */}
      <div
        className='jackpot-bar__content flex items-center flex-1 h-full px-3 gap-3'
        style={sx({
          background: CURRENCY_BACKGROUNDS[currency],
        })}
      >
        {/* Jackpot Logo/Badge - native uses image from images/jackpots/{gc|sc}.png */}
        <div className='flex items-center shrink-0'>
          <img
            src={currency === 'GC' ? '/images/6c76d12c955544717c33b18a97187b7f.png' : '/images/jackpot-sc.png'}
            alt={`${currency} Jackpot`}
            className='h-5 w-auto'
          />
        </div>

        {/* Jackpot Amount and Tier - native: jackpotBlock with flex-col */}
        <div className='flex flex-col flex-1 min-w-0 justify-center' style={sx({ rowGap: '1px' })}>
          {/* Tier Name - native: titleLike fontSize 12, fontWeight 500 */}
          <div
            className='truncate capitalize'
            style={sx({
              color: isGrand ? tierColor : 'var(--color-base-100)',
              fontSize: '12px',
              fontWeight: 500,
              lineHeight: '1.2',
              textTransform: isGrand ? 'uppercase' : 'capitalize',
            })}
          >
            {tierName}
          </div>

          {/* Amount - native: jackpot fontSize 12, fontWeight 600 */}
          <div
            className='font-semibold truncate flex items-center'
            style={sx({
              color: tierColor,
              fontSize: '16px',
              fontFamily: 'var(--font-display)',
              lineHeight: '1.2',
            })}
          >
            {formatCurrency(displayAmount, currency)}
          </div>
        </div>

        {/* Info Button - native: OutlineButton with borderRadius 8, columnGap 8 */}
        <MotionEl.button
          data-testid='jackpot-bottom-bar-info-click'
          type='button'
          onClick={onInfoClick}
          className='jackpot-bar__info-btn flex items-center justify-center gap-1 shrink-0 transition-opacity hover:opacity-80'
          style={sx({
            height: '24px',
            padding: '0 10px',
            borderRadius: '8px', // Native: borderRadius 8
            border: '1px solid var(--color-cyan-400)',
            backgroundColor: 'transparent',
          })}
        >
          <Info size={12} className='jackpot-bar__info-icon' style={sx({ color: 'var(--color-cyan-400)' })} />
          <span
            className='jackpot-bar__info-text'
            style={sx({
              fontSize: '10px',
              fontWeight: 600,
              color: 'var(--color-cyan-400)',
              textTransform: 'uppercase',
            })}
          >
            Info
          </span>
        </MotionEl.button>
      </div>

      {/* Next/Cycle Button - native: separate button section */}
      <MotionEl.button
        data-testid='jackpot-bottom-bar-next-tier'
        type='button'
        onClick={handleNextTier}
        className='jackpot-bar__next-btn flex items-center justify-center shrink-0 transition-opacity hover:opacity-80'
        style={sx({
          width: '40px',
          height: '40px',
          backgroundColor: 'var(--color-base-5)',
        })}
        aria-label='Next jackpot tier'
      >
        <ChevronDown size={18} style={sx({ color: 'var(--color-cyan-400)' })} />
      </MotionEl.button>
    </div>
  )
}
