import { useCountdownTimer } from '@/app/hooks/countdown/useCountdownTimer'

export interface ChainOfferTimerProps {
  endTime: string | number
  onCountdownEnd?: () => void
}

/**
 * Chain Offer Timer
 *
 * Native PlayFame styling reference (OfferChainModal/styles.ts):
 * - backgroundColor: theme.offerChainTimerBG (#D84568)
 * - borderRadius: 16
 * - paddingHorizontal: 10
 * - paddingVertical: 4
 * - fontSize: 16
 * - fontWeight: 600
 * - color: theme.white
 */
export const ChainOfferTimer = ({ endTime, onCountdownEnd }: ChainOfferTimerProps) => {
  const timeLeft = useCountdownTimer(endTime, onCountdownEnd)

  return (
    <div
      role='timer'
      aria-live='polite'
      aria-atomic='true'
      aria-label={`Time remaining: ${timeLeft}`}
      className='chain-offer-timer inline-flex items-center justify-center bg-timer-offer-chain rounded-[16px] px-[10px] py-1 pointer-events-auto'
    >
      {/* Native: fontSize: 16, fontWeight: 600, color: theme.white */}
      <span className='chain-offer-timer__text text-[16px] font-semibold text-white leading-none' aria-hidden='true'>
        {timeLeft}
      </span>
    </div>
  )
}
