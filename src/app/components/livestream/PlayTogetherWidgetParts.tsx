import { memo, useEffect } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { useStreamDuration } from '@/app/hooks/useStreamDuration'
import { cn } from '@/app/utils/cn'
import type { PlayTogetherCurrency, PlayTogetherRoundStats } from '@/app/types/livestream'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { TrophyIcon } from './PlayTogetherIcons'

interface SessionInfoProps {
  maxMultiplier: number
  roundsPlayed: number
  totalRounds: number
  totalWin: number
  currency: PlayTogetherCurrency
}

/**
 * Displays joined Play Together session totals.
 */
export const SessionInfo = memo(function SessionInfo({
  maxMultiplier,
  roundsPlayed,
  totalRounds,
  totalWin,
  currency,
}: SessionInfoProps) {
  const formatWin = (win: number) => {
    if (currency === 'GC') return win.toLocaleString()
    return win.toFixed(2)
  }

  return (
    <div className='play-together__session-info'>
      <div className='play-together__info-item'>
        <TrophyIcon className='play-together__info-icon play-together__info-icon--trophy' />
        <div className='play-together__info-content'>
          <span className='play-together__info-label'>Max Multiplier</span>
          <span className='play-together__info-value play-together__info-value--highlight'>
            {maxMultiplier.toFixed(1)}x
          </span>
        </div>
      </div>
      <div className='play-together__info-item'>
        <div className='play-together__info-content'>
          <span className='play-together__info-label'>Rounds</span>
          <span className='play-together__info-value'>
            {roundsPlayed} / {totalRounds === 999 ? '\u221E' : totalRounds}
          </span>
        </div>
      </div>
      <div className='play-together__info-item'>
        <div className='play-together__info-content'>
          <span className='play-together__info-label'>Total Win</span>
          <span className='play-together__info-value play-together__info-value--win'>
            {formatWin(totalWin)} {currency}
          </span>
        </div>
      </div>
    </div>
  )
})

interface MultiplierHistoryProps {
  history: PlayTogetherRoundStats[]
}

/**
 * Displays recent Play Together round multipliers.
 */
export const MultiplierHistory = memo(function MultiplierHistory({ history }: MultiplierHistoryProps) {
  const recentHistory = history.slice(-5)

  if (recentHistory.length === 0) {
    return (
      <div className='play-together__multiplier-history'>
        <span className='play-together__history-label'>Recent Multipliers</span>
        <div className='play-together__history-empty'>No rounds played yet</div>
      </div>
    )
  }

  return (
    <div className='play-together__multiplier-history'>
      <span className='play-together__history-label'>Recent Multipliers</span>
      <div className='play-together__history-list'>
        <AnimatePresence mode='popLayout'>
          {recentHistory.map((round, index) => (
            <m.div
              key={round.timestamp}
              className={cn(
                'play-together__history-item',
                round.multiplier >= 10 && 'play-together__history-item--big',
                round.multiplier >= 50 && 'play-together__history-item--mega',
                round.multiplier === 0 && 'play-together__history-item--zero',
              )}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2, delay: index * 0.05 }}
            >
              {round.multiplier > 0 ? `${round.multiplier.toFixed(1)}x` : '0x'}
            </m.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
})

interface WinNotificationProps {
  lastWin: number
  multiplier: number
  currency: PlayTogetherCurrency
  onDismiss: () => void
}

/**
 * Shows and auto-dismisses the latest Play Together win.
 */
export const WinNotification = memo(function WinNotification({
  lastWin,
  multiplier,
  currency,
  onDismiss,
}: WinNotificationProps) {
  const isBigWin = multiplier >= 10
  const isMegaWin = multiplier >= 50
  const { clearTimeouts: clearDismissTimer, scheduleTimeout: scheduleDismissTimer } = useTimeoutRegistry()

  useEffect(() => {
    clearDismissTimer()
    scheduleDismissTimer(onDismiss, 3000)
    return clearDismissTimer
  }, [onDismiss, clearDismissTimer, scheduleDismissTimer])

  const formatWin = (win: number) => {
    if (currency === 'GC') return win.toLocaleString()
    return win.toFixed(2)
  }

  return (
    <m.div
      className={cn(
        'play-together__win-notification',
        isBigWin && 'play-together__win-notification--big',
        isMegaWin && 'play-together__win-notification--mega',
      )}
      initial={{ opacity: 0, scale: 0.5, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.5, y: -20 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      <div className='play-together__win-title'>{isMegaWin ? 'MEGA WIN!' : isBigWin ? 'BIG WIN!' : 'WIN!'}</div>
      <div className='play-together__win-multiplier'>{multiplier.toFixed(1)}x</div>
      <div className='play-together__win-amount'>
        +{formatWin(lastWin)} {currency}
      </div>
    </m.div>
  )
})

/**
 * Renders a live duration label for a Play Together session.
 */
export function SessionDuration({ startedAt }: { startedAt: number }) {
  const duration = useStreamDuration(startedAt)
  return <span>{duration}</span>
}
