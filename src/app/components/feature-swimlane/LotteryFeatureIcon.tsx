import {
  useFormattedCountdown,
  useFormattedExpirationCountdown,
  useLotteryDialogState,
  useTicketBalance,
  useUIState,
} from '@/app/stores/features/useLotteryStore'
import '@/app/styles/lottery.css'
import { useEffect, useRef, useState } from 'react'
import { HomeFeatureIcon } from '../lobby/HomeFeatureIcon'
import { useBrand } from '@/app/brands'
import { getLotteryIconSrc } from './featureIconAssets'

/**
 * LotteryFeatureIcon - Feature swimlane icon for the lottery/hourly draw
 *
 * Three-state display:
 * 1. COLLECTING: Shows progress bar (% to next ticket) + countdown timer (to next draw)
 * 2. DRAW AVAILABLE: Gold icon, no progress/timer, soft pulsing animation
 * 3. CLAIM AVAILABLE: Win icon, no progress, expiration timer, pulsing animation
 *
 * Triggers a pop animation when ticket progress increases.
 */
export const LotteryFeatureIcon = () => {
  const uiState = useUIState()
  const countdown = useFormattedCountdown()
  const expirationCountdown = useFormattedExpirationCountdown()
  const { progressToNextTicket } = useTicketBalance()
  const { open } = useLotteryDialogState()
  const [animateTrigger, setAnimateTrigger] = useState(0)
  const prevProgressRef = useRef(progressToNextTicket || 0)
  const brand = useBrand()

  // Trigger pop animation on progress increase
  useEffect(() => {
    const current = progressToNextTicket || 0
    if (current > prevProgressRef.current || (prevProgressRef.current > 0.9 && current < 0.1)) {
      setAnimateTrigger((prev) => prev + 1)
    }
    prevProgressRef.current = current
  }, [progressToNextTicket])

  // Determine icon based on state
  const getIconSrc = () => {
    switch (uiState) {
      case 'draw_available':
        return getLotteryIconSrc(brand.id, 'draw')
      case 'claim_available':
        return getLotteryIconSrc(brand.id, 'claim')
      case 'collecting':
      default:
        return getLotteryIconSrc(brand.id, 'collecting')
    }
  }

  // Determine timer text based on state
  const getTimerText = (): string | undefined => {
    switch (uiState) {
      case 'draw_available':
        // No timer in draw state
        return undefined
      case 'claim_available':
        // Show expiration countdown
        return expirationCountdown || undefined
      case 'collecting':
      default:
        // Show countdown to next draw
        return countdown
    }
  }

  // Determine progress value (only show in collecting state)
  const getProgress = (): number | undefined => {
    if (uiState === 'collecting') {
      return (progressToNextTicket || 0) * 100
    }
    return undefined
  }

  // Apply pulsing animation to draw and claim states
  const shouldPulse = uiState === 'draw_available' || uiState === 'claim_available'

  return (
    <div
      data-testid='lottery-feature-icon'
      className={`relative transition-transform duration-200 ${shouldPulse ? 'lottery-icon-pulse' : ''} ${animateTrigger > 0 ? 'lottery-feature-icon-pop' : ''}`}
      key={animateTrigger}
    >
      <HomeFeatureIcon
        data-testid='feature-icon-lottery'
        imageSrc={getIconSrc()}
        imageAlt='Lottery'
        label='Lottery'
        onClick={open}
        timerText={getTimerText()}
        progress={getProgress()}
      />
    </div>
  )
}
