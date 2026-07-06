/**
 * SlotControls Component
 *
 * Bet controls, payline toggles, and spin button for the slot machine.
 */

import { m } from 'motion/react'
import { Volume2, VolumeX } from 'lucide-react'
import { BET_OPTIONS, LINE_MAP } from './slotConfig'
import { sx } from '@/shared/utils/sx'

interface SlotControlsProps {
  gameState: {
    currentBet: number
    betPerLine: number
    isSpinning: boolean
    soundEnabled: boolean
    freeSpins: number
  }
  totalBet: number
  effectiveBalance: number
  showPaylines: boolean
  onTogglePaylines: () => void
  onSetLines: (lines: number) => void
  onSetBetPerLine: (bet: number) => void
  onToggleSound: () => void
  onSpin: () => void
}

/**
 * Renders the Slot Controls mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function SlotControls({
  gameState,
  totalBet,
  effectiveBalance,
  showPaylines,
  onTogglePaylines,
  onSetLines,
  onSetBetPerLine,
  onToggleSound,
  onSpin,
}: SlotControlsProps) {
  return (
    <div
      className='flex flex-col gap-3 p-3 rounded-lg'
      style={sx({
        backgroundColor: 'var(--color-surface-elevated)',
        border: '1px solid var(--color-border-default)',
      })}
    >
      {/* Bet Controls Row */}
      <div className='flex justify-between items-center'>
        {/* Lines Control */}
        <div className='flex items-center gap-2'>
          <m.button
            data-testid='slot-controls-toggle-paylines'
            type='button'
            onClick={onTogglePaylines}
            className='text-xs uppercase tracking-wider transition-colors'
            style={sx({
              color: showPaylines ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
              textDecoration: showPaylines ? 'underline' : 'none',
            })}
            title={showPaylines ? 'Hide paylines' : 'Show paylines'}
          >
            Lines
          </m.button>
          <div className='flex items-center gap-1'>
            <m.button
              data-testid='slot-controls-set-lines'
              type='button'
              onClick={() => {
                onSetLines(gameState.currentBet - 1)
              }}
              disabled={gameState.isSpinning || gameState.currentBet <= 1}
              className='w-7 h-7 rounded-full flex items-center justify-center font-bold transition-opacity disabled:opacity-50'
              style={sx({
                backgroundColor: 'var(--color-surface-canvas)',
                color: 'var(--color-text-secondary)',
                border: '1px solid var(--color-border-default)',
              })}
            >
              -
            </m.button>
            <m.button
              data-testid='slot-controls-toggle-paylines-2'
              type='button'
              onClick={onTogglePaylines}
              className='w-8 text-center font-bold transition-colors'
              style={sx({
                color: showPaylines ? 'var(--color-info)' : 'var(--color-text-primary)',
              })}
              title='Click to toggle payline preview'
            >
              {gameState.currentBet}
            </m.button>
            <m.button
              data-testid='slot-controls-set-lines-2'
              type='button'
              onClick={() => {
                onSetLines(gameState.currentBet + 1)
              }}
              disabled={gameState.isSpinning || gameState.currentBet >= LINE_MAP.length}
              className='w-7 h-7 rounded-full flex items-center justify-center font-bold transition-opacity disabled:opacity-50'
              style={sx({
                backgroundColor: 'var(--color-surface-canvas)',
                color: 'var(--color-text-secondary)',
                border: '1px solid var(--color-border-default)',
              })}
            >
              +
            </m.button>
          </div>
        </div>

        {/* Bet Per Line Control */}
        <div className='flex items-center gap-2'>
          <span className='text-xs uppercase tracking-wider' style={sx({ color: 'var(--color-text-muted)' })}>
            SC
          </span>
          <m.select
            value={gameState.betPerLine}
            onChange={(e) => {
              onSetBetPerLine(Number(e.target.value))
            }}
            disabled={gameState.isSpinning}
            className='px-2 py-1 rounded font-bold disabled:opacity-50'
            style={sx({
              backgroundColor: 'var(--color-surface-canvas)',
              color: 'var(--color-text-primary)',
              border: '1px solid var(--color-border-default)',
            })}
          >
            {BET_OPTIONS.map((bet) => (
              <option key={bet} value={bet}>
                {bet}
              </option>
            ))}
          </m.select>
        </div>

        {/* Total Bet Display */}
        <div className='flex flex-col items-end'>
          <span className='text-xs uppercase tracking-wider' style={sx({ color: 'var(--color-text-muted)' })}>
            Total SC
          </span>
          <span className='font-bold' style={sx({ color: 'var(--color-gc)' })}>
            {totalBet.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Spin Button Row */}
      <div className='flex gap-2'>
        {/* Sound Toggle */}
        <m.button
          data-testid='slot-controls-toggle-sound'
          type='button'
          onClick={onToggleSound}
          className='w-10 h-10 rounded-full flex items-center justify-center transition-opacity'
          style={sx({
            backgroundColor: gameState.soundEnabled
              ? 'var(--color-surface-canvas)'
              : 'color-mix(in oklch, var(--color-error) 16%, var(--color-surface-canvas))',
            border: `1px solid ${gameState.soundEnabled ? 'var(--color-border-default)' : 'var(--color-error)'}`,
            color: gameState.soundEnabled ? 'var(--color-text-secondary)' : 'var(--color-error)',
          })}
          aria-label={gameState.soundEnabled ? 'Mute sounds' : 'Unmute sounds'}
        >
          {gameState.soundEnabled ? <Volume2 size={18} aria-hidden='true' /> : <VolumeX size={18} aria-hidden='true' />}
        </m.button>

        {/* Spin Button */}
        <m.button
          data-testid='slot-controls-spin'
          type='button'
          onClick={onSpin}
          disabled={gameState.isSpinning || (effectiveBalance < totalBet && gameState.freeSpins === 0)}
          className='flex-1 py-3 rounded-full font-bold uppercase tracking-wider transition-all disabled:opacity-50 active:scale-95'
          style={sx({
            background: gameState.isSpinning ? 'var(--color-surface-canvas)' : 'var(--gradient-cta)',
            color: 'var(--color-text-primary)',
            boxShadow: gameState.isSpinning ? 'none' : 'var(--shadow-glow-cyan)',
          })}
        >
          {gameState.isSpinning
            ? 'Spinning...'
            : gameState.freeSpins > 0
              ? `Free Spin (${String(gameState.freeSpins)})`
              : 'Spin'}
        </m.button>
      </div>
    </div>
  )
}
