import type { LotteryUIState } from '@/app/types/lottery'

export type LotteryWidePillKind = 'collectingFront' | 'draw' | 'win'

export interface LotteryInPlayViewState {
  frontImageKind: LotteryWidePillKind
  hasClaim: boolean
  hasDrawToView: boolean
  isCollecting: boolean
  shouldPulse: boolean
  timerText: string | undefined
}

export interface LotteryTicketParticle {
  amount: number
  id: number
  x: number
  y: number
}

interface ParticleAnchorRect {
  bottom: number
  left: number
  width: number
}

/**
 * Builds display state for the lottery in-play pill from store state.
 */
export function getLotteryInPlayViewState(
  uiState: LotteryUIState,
  countdown: string,
  expirationCountdown: string,
): LotteryInPlayViewState {
  const hasDrawToView = uiState === 'draw_available'
  const hasClaim = uiState === 'claim_available'
  const isCollecting = uiState === 'collecting'

  return {
    frontImageKind: hasDrawToView ? 'draw' : hasClaim ? 'win' : 'collectingFront',
    hasClaim,
    hasDrawToView,
    isCollecting,
    shouldPulse: hasDrawToView || hasClaim,
    timerText: getLotteryInPlayTimerText(uiState, countdown, expirationCountdown),
  }
}

/**
 * Returns positive ticket deltas that should animate as earned particles.
 */
export function getLotteryTicketDelta(currentTickets: number, previousTickets: number): number {
  return Math.max(0, currentTickets - previousTickets)
}

/**
 * Creates a fixed-position ticket particle anchored below the widget.
 */
export function createLotteryTicketParticle(
  id: number,
  amount: number,
  rect: ParticleAnchorRect,
): LotteryTicketParticle {
  return {
    id,
    amount,
    x: rect.left + rect.width / 2,
    y: rect.bottom,
  }
}

function getLotteryInPlayTimerText(
  uiState: LotteryUIState,
  countdown: string,
  expirationCountdown: string,
): string | undefined {
  if (uiState === 'draw_available') return undefined
  if (uiState === 'claim_available') return expirationCountdown || undefined
  return countdown
}
