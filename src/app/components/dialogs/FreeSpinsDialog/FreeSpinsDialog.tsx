/**
 * FreeSpinsDialog Component
 *
 * Displays a free spins offer/reward that users can claim.
 * Shows the number of free spins, supports single or multiple games.
 *
 * Based on production: FreeSpinsDialog from b2-playfame-ui
 * - Shows congratulations image at top
 * - Text format: "You have X FREE {currency} spins"
 * - Currency coloring: SC=green (#00ff41), GC=gold
 * - Single game: shows disabled game tile
 * - Multiple games: shows horizontal scrollable game list to select from
 * - "Play Free Spins Now" button (CYAN - brand default, NOT red)
 * - Shows expiration date
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { m } from 'motion/react'
import { Modal } from '@/app/components/ui'
import { cn } from '@/app/utils/cn'
import { fadeInUp, springScaleIn } from '@/app/animations/sharedVariants'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { useDragScroll } from '@/app/hooks/useDragScroll'
import { formatExpirationRelative, getTimeDiff } from '@/app/utils/timeFormatters'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

export interface FreeSpinGame {
  code: string
  name: string
  thumbnail?: string
}

export interface FreeSpinsDialogProps {
  isOpen: boolean
  onClose: () => void
  spinsCount: number
  currency?: 'GC' | 'SC'
  games: FreeSpinGame[]
  expiresAt?: number
  onPlayGame: (gameCode: string) => void
}

/* -----------------------------------------------------------------------------
 * Animation Variants (using shared variants)
 * -------------------------------------------------------------------------- */

const iconVariants = springScaleIn({ delay: 0.1 })
const contentVariants = fadeInUp({ duration: 0.4, delay: 0.3 })
const buttonVariants = fadeInUp({ duration: 0.3, delay: 0.5 })

/* -----------------------------------------------------------------------------
 * Game Tile Component (for single game or multiple games list)
 * -------------------------------------------------------------------------- */

interface GameTileProps {
  game: FreeSpinGame
  selected?: boolean
  disabled?: boolean
  onSelect?: () => void
}

const GameTile = ({ game, selected, disabled, onSelect }: GameTileProps) => {
  return (
    <m.button
      data-testid='free-spins-dialog-select'
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        'relative flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden transition-all duration-200',
        'bg-[var(--color-surface-base)]',
        selected && 'ring-2 ring-[var(--color-cyan-400)]',
        !disabled && !selected && 'hover:ring-2 hover:ring-[var(--color-cyan-400)]/50',
        disabled && 'opacity-70 cursor-default',
      )}
    >
      {game.thumbnail ? (
        <img
          src={game.thumbnail}
          alt={game.name}
          className='w-full h-full object-cover'
          onError={(e) => {
            e.currentTarget.style.display = 'none'
          }}
        />
      ) : (
        <div className='w-full h-full flex items-center justify-center bg-gradient-to-br from-[var(--color-base-10)] to-[var(--color-base-5)]'>
          <span className='text-[10px] font-black uppercase text-[var(--color-text-muted)]'>Game</span>
        </div>
      )}
      {/* Selection state */}
      {selected && (
        <div className='absolute top-1 right-1 rounded-full bg-[var(--color-cyan-400)] px-1.5 py-0.5 text-[8px] font-black uppercase leading-none text-[var(--color-base-0)]'>
          Selected
        </div>
      )}
    </m.button>
  )
}

/* -----------------------------------------------------------------------------
 * Main Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Free Spins Dialog mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const FreeSpinsDialog = ({
  isOpen,
  onClose,
  spinsCount,
  currency = 'SC',
  games,
  expiresAt,
  onPlayGame,
}: FreeSpinsDialogProps) => {
  const { nowMs } = useCurrentTime({ enabled: expiresAt != null, intervalMs: 60_000 })
  const isSingleGame = games.length === 1
  const [selectedGameIndex, setSelectedGameIndex] = useState(isSingleGame ? 0 : -1)
  const { ref: gamesScrollRef } = useDragScroll()

  const selectedGame = selectedGameIndex >= 0 ? games[selectedGameIndex] : null
  const gameCodeSignature = games.map((game) => game.code).join('|')
  const expirationText = useMemo(
    () => (expiresAt != null ? formatExpirationRelative(getTimeDiff(expiresAt, nowMs)) : ''),
    [expiresAt, nowMs],
  )

  // Reset selection when dialog opens or offered game set changes.
  // Prevents stale index when offers switch between different game arrays.
  useEffect(() => {
    if (!isOpen) return
    setSelectedGameIndex(games.length === 1 ? 0 : -1)
  }, [isOpen, gameCodeSignature, games.length])

  const handlePlayGame = useCallback(() => {
    if (!selectedGame) return
    onPlayGame(selectedGame.code)
    onClose()
  }, [selectedGame, onPlayGame, onClose])

  // Color based on currency (like native)
  const spinsColor = currency === 'SC' ? 'text-[var(--color-success)]' : 'text-[var(--color-gold)]'
  const currencyLabel = currency === 'SC' ? 'Sweepstakes Coins' : 'Gold Coins'

  return (
    <Modal isOpen={isOpen} onClose={onClose} size='full' showCloseButton={true} closeOnBackdropClick={true}>
      <Modal.Content className='px-4 pt-8 pb-6'>
        {/* Congratulations image (like production FreeSpinsDialog) */}
        <div className='flex justify-center mb-4'>
          <m.div variants={iconVariants} initial='hidden' animate='visible' className='relative'>
            {/* Background glow */}
            <div className='absolute inset-0 w-28 h-20 bg-[var(--color-gold)]/20 rounded-full blur-xl' />

            {/* Congratulations image - falls back to celebration graphic */}
            <div className='relative'>
              <img
                src='/assets/images/dialogs/congrats.webp'
                alt='Congratulations'
                className='w-28 h-20 object-contain'
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                  const fallback = e.currentTarget.nextElementSibling as HTMLElement | null
                  if (fallback) fallback.style.display = 'flex'
                }}
              />
              {/* Fallback: text treatment when the bitmap is unavailable */}
              <div className='hidden w-24 h-24 rounded-xl bg-gradient-to-br from-[var(--color-gold)] to-[var(--color-gold-dark)] items-center justify-center text-center'>
                <span className='text-sm font-black uppercase leading-tight text-[var(--color-base-0)]'>
                  Free Spins
                </span>
              </div>
            </div>
          </m.div>
        </div>

        {/* Header - "You have X FREE" format (like native) */}
        <Modal.Header className='mb-4'>
          <m.div variants={contentVariants} initial='hidden' animate='visible'>
            <p className='text-sm text-[var(--color-text-muted)]'>You have</p>
            <h2 className='text-4xl font-display font-bold'>
              <span className={spinsColor}>{spinsCount}</span>{' '}
              <span className='text-[var(--color-text-primary)]'>FREE</span>
            </h2>
            <p className='mt-1 text-sm text-[var(--color-text-muted)]'>{currencyLabel} Spins</p>
          </m.div>
        </Modal.Header>

        {/* Game selection area */}
        <m.div variants={contentVariants} initial='hidden' animate='visible' className='mb-4'>
          {isSingleGame && selectedGame ? (
            // Single game - show disabled tile (like native GameTile.Default with disabled prop)
            <div className='flex justify-center'>
              <div className='flex flex-col items-center'>
                <GameTile game={selectedGame} disabled selected />
                <p className='mt-2 text-sm font-medium text-[var(--color-text-primary)]'>{selectedGame.name}</p>
              </div>
            </div>
          ) : (
            // Multiple games - horizontal scroll list (like native FreeSpinsGamesList)
            <div>
              <p className='text-xs text-[var(--color-text-muted)] mb-3 text-center'>Select a game to play</p>
              <div
                ref={gamesScrollRef}
                className='flex gap-3 overflow-x-auto overscroll-x-contain pb-2 -mx-4 px-4 scrollbar-hide justify-center'
              >
                {games.map((game, index) => (
                  <div key={game.code} className='flex flex-col items-center'>
                    <GameTile
                      game={game}
                      selected={selectedGameIndex === index}
                      onSelect={() => {
                        setSelectedGameIndex(index)
                      }}
                    />
                    <p className='mt-1 text-xs text-[var(--color-text-muted)] text-center truncate max-w-[96px]'>
                      {game.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </m.div>

        {/* "Play Free Spins Now" button - cyan/brand default (like production) */}
        <m.div variants={buttonVariants} initial='hidden' animate='visible'>
          <m.button
            data-testid='free-spins-dialog-play-game'
            onClick={handlePlayGame}
            disabled={!selectedGame}
            className={cn(
              'w-full py-4 rounded-xl font-bold text-lg transition-all duration-200',
              selectedGame
                ? 'bg-gradient-to-r from-[var(--color-cyan-500)] to-[var(--color-cyan-400)] text-[var(--color-base-0)] hover:opacity-90 active:scale-98 shadow-lg shadow-[var(--color-cyan-500)]/30'
                : 'bg-[var(--color-base-20)] text-[var(--color-text-muted)] cursor-not-allowed',
            )}
          >
            Play Free Spins Now
          </m.button>
        </m.div>

        {/* Expiration text (like native) */}
        {Boolean(expiresAt) && (
          <m.p
            variants={contentVariants}
            initial='hidden'
            animate='visible'
            className='text-xs text-center text-[var(--color-text-muted)] mt-4'
          >
            Free spins expire in <span className='font-medium text-[var(--color-warning)]'>{expirationText}</span>
          </m.p>
        )}
      </Modal.Content>
    </Modal>
  )
}

export default FreeSpinsDialog
