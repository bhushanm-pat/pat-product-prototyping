/**
 * PlayTogetherWidget Component
 *
 * Production-like Play Together feature for the creator livestream.
 * Based on patrianna-ui-features/packages/creators-core/containers/PlayTogether
 *
 * Features:
 * - BetSelector - User selects their bet amount
 * - RoundsSelector - Choose number of rounds (10, 20, 50, 100, 200, ∞)
 * - CurrencySwitcher - Toggle between GC and SC
 * - MultiplierHistory - Live multiplier updates
 * - SessionInfo - Max multiplier and balance display
 * - WinNotification - BigWin/SmallWin animations
 *
 * @module livestream/PlayTogetherWidget
 */

import { useState, useEffect, useMemo, useCallback } from 'react'
import { m, AnimatePresence } from 'motion/react'
import { cn } from '@/app/utils/cn'
import { usePlayTogetherState, useCurrentStream } from '@/app/stores/features/useLivestreamStore'
import { useWalletBalance } from '@/app/stores/core/useWalletStore'
import { Button } from '@/app/components/ui'
import type { PlayTogetherCurrency } from '@/app/types/livestream'
import { PlayIcon, StopIcon, TrophyIcon } from './PlayTogetherIcons'
import { CurrencySwitcher } from './CurrencySwitcher'
import { BetSelector } from './BetSelector'
import { RoundsSelector } from './RoundsSelector'
import { MultiplierHistory, SessionDuration, SessionInfo, WinNotification } from './PlayTogetherWidgetParts'

/* -----------------------------------------------------------------------------
 * Main Component - RoundPlay Architecture
 * -------------------------------------------------------------------------- */

/**
 * Renders the Play Together Widget mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function PlayTogetherWidget() {
  const { session, isJoined, joinPlayTogether, leavePlayTogether, updateSession } = usePlayTogetherState()
  const currentStream = useCurrentStream()
  const { gc, sc } = useWalletBalance()

  // Local state for user selections
  const [selectedCurrency, setSelectedCurrency] = useState<PlayTogetherCurrency>('SC')
  const [selectedBet, setSelectedBet] = useState(2.5)
  const [selectedRounds, setSelectedRounds] = useState(50)
  const [showWinNotification, setShowWinNotification] = useState(false)
  const [lastWinData, setLastWinData] = useState<{ win: number; multiplier: number } | null>(null)

  // Get available bets for current currency
  const availableBets = useMemo(() => {
    if (!session) return selectedCurrency === 'GC' ? [100, 250, 500, 1000] : [0.25, 0.5, 1, 2.5]
    return session.allowedWagers[selectedCurrency]
  }, [session, selectedCurrency])

  // Current balance for selected currency
  const currentBalance = selectedCurrency === 'GC' ? gc : sc

  // Sync selected bet when currency changes
  useEffect(() => {
    if (availableBets.length > 0 && !availableBets.includes(selectedBet)) {
      const midBet = availableBets[Math.floor(availableBets.length / 2)]
      if (midBet != null) setSelectedBet(midBet)
    }
  }, [selectedCurrency, availableBets, selectedBet])

  // Handle win notifications
  useEffect(() => {
    if (session?.lastWinAmount != null && session.lastWinAmount > 0 && isJoined) {
      const lastEntry = session.multiplierHistory[session.multiplierHistory.length - 1]
      const lastMultiplier = lastEntry ? lastEntry.multiplier : 1
      if (lastMultiplier > 0) {
        setLastWinData({ win: session.lastWinAmount, multiplier: lastMultiplier })
        setShowWinNotification(true)
      }
    }
  }, [session?.lastWinAmount, session?.multiplierHistory, isJoined])

  // Handle currency change
  const handleCurrencyChange = useCallback(
    (currency: PlayTogetherCurrency) => {
      setSelectedCurrency(currency)
      if (isJoined && session) {
        updateSession({ currency })
      }
    },
    [isJoined, session, updateSession],
  )

  // Handle bet change
  const handleBetChange = useCallback(
    (bet: number) => {
      setSelectedBet(bet)
      if (isJoined && session) {
        updateSession({ userBet: bet })
      }
    },
    [isJoined, session, updateSession],
  )

  // Handle rounds change
  const handleRoundsChange = useCallback(
    (rounds: number) => {
      setSelectedRounds(rounds)
      if (isJoined && session) {
        updateSession({ userRounds: rounds })
      }
    },
    [isJoined, session, updateSession],
  )

  // Handle join
  const handleJoin = useCallback(() => {
    joinPlayTogether()
  }, [joinPlayTogether])

  // Handle leave/stop
  const handleStop = useCallback(() => {
    leavePlayTogether()
  }, [leavePlayTogether])

  // No session available
  if (!session || !currentStream) {
    return null
  }

  // Session is not active
  if (session.status !== 'active') {
    return (
      <div className='play-together play-together--inactive'>
        <div className='play-together__inactive-message'>
          Play Together session has ended
          {session.statusReason && (
            <span className='play-together__status-reason'>Reason: {session.statusReason.replace(/_/g, ' ')}</span>
          )}
        </div>
      </div>
    )
  }

  const insufficientFunds = currentBalance < selectedBet

  return (
    <m.div
      className='play-together'
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
    >
      {/* Header */}
      <div className='play-together__header'>
        <div className='play-together__header-title'>
          <PlayIcon className='play-together__header-icon' />
          <span>Play Together</span>
        </div>
        <div className='play-together__header-status'>
          <span className='play-together__status-dot' />
          LIVE
        </div>
      </div>

      {/* Game Info */}
      <div className='play-together__game'>
        <img
          src={session.gameThumbnail}
          alt={session.gameTitle}
          className='play-together__game-thumbnail'
          onError={(e) => {
            e.currentTarget.src = '/assets/images/game-thumbnails/default.webp'
          }}
        />
        <div className='play-together__game-info'>
          <h3 className='play-together__game-title'>{session.gameTitle}</h3>
          <p className='play-together__game-streamer'>with {currentStream.creator.displayName}</p>
          <p className='play-together__game-participants'>{session.participantCount.toLocaleString()} playing</p>
        </div>
      </div>

      {/* Currency Switcher */}
      <CurrencySwitcher currency={selectedCurrency} onCurrencyChange={handleCurrencyChange} disabled={isJoined} />

      {/* Bet and Rounds Selectors */}
      <div className='play-together__selectors'>
        <BetSelector
          value={selectedBet}
          steps={availableBets}
          onChange={handleBetChange}
          currency={selectedCurrency}
          disabled={isJoined}
        />
        <RoundsSelector value={selectedRounds} onChange={handleRoundsChange} disabled={isJoined} />
      </div>

      {/* Balance Info */}
      <div className='play-together__balance'>
        <span className='play-together__balance-label'>Balance:</span>
        <span className={cn('play-together__balance-value', insufficientFunds && 'play-together__balance-value--low')}>
          {selectedCurrency === 'GC' ? currentBalance.toLocaleString() : currentBalance.toFixed(2)} {selectedCurrency}
        </span>
      </div>

      {/* Session Info (when joined) */}
      {isJoined && (
        <SessionInfo
          maxMultiplier={session.maxMultiplier}
          roundsPlayed={session.roundsPlayed}
          totalRounds={session.userRounds}
          totalWin={session.totalWin}
          currency={selectedCurrency}
        />
      )}

      {/* Multiplier History (when joined) */}
      {isJoined && <MultiplierHistory history={session.multiplierHistory} />}

      {/* Action Button */}
      <div className='play-together__action'>
        {isJoined ? (
          <Button
            data-testid='play-together-widget-stop'
            variant='outline'
            size='md'
            fullWidth
            onClick={handleStop}
            className='play-together__button play-together__button--stop'
          >
            <StopIcon className='play-together__button-icon' />
            Stop Playing
          </Button>
        ) : (
          <Button
            data-testid='play-together-widget-join'
            variant='cta'
            size='md'
            fullWidth
            onClick={handleJoin}
            disabled={insufficientFunds}
            className='play-together__button play-together__button--join'
          >
            <PlayIcon className='play-together__button-icon' />
            {insufficientFunds ? 'Insufficient Funds' : 'Start Playing'}
          </Button>
        )}
      </div>

      {/* Info text */}
      <p className='play-together__info'>
        {isJoined ? `Session time: ` : 'Play the same game alongside the creator'}
        {isJoined && <SessionDuration startedAt={session.startedAt} />}
      </p>

      {/* Win Notification Overlay */}
      <AnimatePresence>
        {showWinNotification && lastWinData && (
          <WinNotification
            lastWin={lastWinData.win}
            multiplier={lastWinData.multiplier}
            currency={selectedCurrency}
            onDismiss={() => {
              setShowWinNotification(false)
            }}
          />
        )}
      </AnimatePresence>
    </m.div>
  )
}

/* -----------------------------------------------------------------------------
 * Compact Version for Mobile
 * -------------------------------------------------------------------------- */

/**
 * Renders the Play Together Compact mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function PlayTogetherCompact() {
  const { session, isJoined, joinPlayTogether } = usePlayTogetherState()
  const currentStream = useCurrentStream()

  if (!session || !currentStream || session.status !== 'active') {
    return null
  }

  return (
    <m.button
      data-testid='play-together-widget-join-play-together'
      className={cn('play-together-compact', isJoined && 'play-together-compact--joined')}
      onClick={joinPlayTogether}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      disabled={isJoined}
    >
      <div className='play-together-compact__icon'>
        {isJoined ? (
          <StopIcon className='play-together-compact__icon-svg' />
        ) : (
          <PlayIcon className='play-together-compact__icon-svg' />
        )}
      </div>
      <div className='play-together-compact__content'>
        <span className='play-together-compact__title'>{isJoined ? 'Playing Together' : 'Join Play Together'}</span>
        <span className='play-together-compact__game'>
          {session.gameTitle} • {session.participantCount} playing
        </span>
      </div>
      {isJoined && session.maxMultiplier > 0 && (
        <div className='play-together-compact__multiplier'>
          <TrophyIcon className='play-together-compact__trophy' />
          <span>{session.maxMultiplier.toFixed(1)}x</span>
        </div>
      )}
    </m.button>
  )
}
