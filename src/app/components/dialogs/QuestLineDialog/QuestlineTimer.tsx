import { useCountdownTimer } from '@/app/hooks/countdown/useCountdownTimer'
import type { TimeDiff } from '@/app/utils/timeFormatters'

export interface QuestlineTimerProps {
  endTime: string | number
  /** Timer label prefix: 'Ends in', 'Claim by', or 'Expired'. Defaults to 'Ends in'. */
  timerLabel?: 'Ends in' | 'Claim by' | 'Expired'
  /**
   * Whether all quests have reached 100% progress.
   * When true, timer shows frozen "Ends in 00:00:00" instead of active countdown.
   */
  allQuestsCompleted?: boolean
  onCountdownEnd?: () => void
  className?: string
}

/**
 * Formats countdown time based on remaining duration
 */
function formatCountdown(diff: TimeDiff): string {
  if (diff.days > 0) {
    return `${String(diff.days)}d ${String(diff.hours)}h`
  }
  return `${String(diff.hours).padStart(2, '0')}:${String(diff.minutes).padStart(2, '0')}:${String(diff.seconds).padStart(2, '0')}`
}

/**
 * Questline Timer
 *
 * Matches native PlayFame styling (QuestlineTimer/styles.ts):
 * - backgroundColor: #D84568 (theme.offerChainTimerBG)
 * - borderRadius: 50 (pill)
 * - paddingVertical: 8, paddingHorizontal: 16
 * - color: white, fontWeight: 700, textTransform: uppercase, fontSize: 16
 *
 * Timer behavior based on production:
 * - Active phase (quests in progress): "Ends in XX:XX:XX" (live countdown)
 * - All quests completed (100% progress): "Ends in 00:00:00" (frozen at zero)
 * - Expired: "Ends in 00:00:00" (frozen at zero)
 */
export const QuestlineTimer = ({
  endTime,
  timerLabel = 'Ends in',
  allQuestsCompleted = false,
  onCountdownEnd,
  className = '',
}: QuestlineTimerProps) => {
  const isFrozen = allQuestsCompleted || timerLabel === 'Expired'
  const timerStateClass =
    timerLabel === 'Claim by'
      ? 'questline-timer--claim'
      : timerLabel === 'Expired'
        ? 'questline-timer--expired'
        : 'questline-timer--active'
  const countdownText = useCountdownTimer(endTime, {
    onCountdownEnd: isFrozen ? undefined : onCountdownEnd,
    formatter: formatCountdown,
    expiredText: '00:00:00',
  })
  const displayText = `${timerLabel} ${isFrozen ? '00:00:00' : countdownText}`

  return (
    <div
      role='timer'
      aria-live='polite'
      aria-atomic='true'
      aria-label={displayText}
      className={`questline-timer ${timerStateClass} inline-flex items-center justify-center self-center rounded-full bg-timer-offer-chain px-4 py-2 ${className}`}
    >
      {/* Native: fontSize: 16, fontWeight: 700, uppercase, color: white */}
      <span
        className='questline-timer__text uppercase text-white font-bold text-[16px] leading-none'
        aria-hidden='true'
      >
        {displayText}
      </span>
    </div>
  )
}
