import { abbreviateNumber } from '@/app/utils/formatUtils'
import type { PendingDraw, TicketBalance, Winner as StoreWinner } from '@/app/types/lottery'
import type { DrawIconState, LotteryMode, Winner } from './lib/types'
import { DRAW_ICON_STATES } from './lib/types'

type RngFunction = () => number

const WIN_POSITION_ICON_MAP: Record<number, DrawIconState> = {
  1: 'first',
  2: 'second',
  3: 'third',
}

const FALLBACK_WINNERS: Winner[] = [
  { position: 1, displayName: 'Maria L.', amount: 20000, scAmount: 200, freeSpins: 10, isCurrentUser: false },
  { position: 2, displayName: 'John S.', amount: 10000, scAmount: 200, freeSpins: 10, isCurrentUser: false },
  { position: 3, displayName: 'Sarah K.', amount: 5000, scAmount: 200, freeSpins: 10, isCurrentUser: false },
]

export interface LotteryDisplayTicketCounts {
  goldenTickets: number
  regularTickets: number
}

/**
 * Maps draw viewing state to the Figma lottery viewer mode.
 */
export function getLotteryViewerMode(
  isViewingDraw: boolean,
  drawAnimationPhase: 'idle' | 'animating' | 'results',
  resultType: string | undefined,
): LotteryMode {
  if (!isViewingDraw) return 'active'
  if (drawAnimationPhase === 'animating') return 'draw'
  return resultType === 'won' ? 'win' : 'fail'
}

/**
 * Maps lottery store winners to the Figma viewer winner shape.
 */
export function getLotteryViewerWinners(storeWinners: StoreWinner[] | undefined): Winner[] {
  if (!storeWinners || storeWinners.length === 0) return FALLBACK_WINNERS

  return storeWinners.map((winner) => ({
    position: winner.position,
    displayName: winner.displayName,
    amount: winner.amount,
    scAmount: winner.scAmount,
    freeSpins: winner.freeSpins,
    isCurrentUser: winner.isCurrentUser,
  }))
}

/**
 * Returns the primary prize amount to show for the current viewer mode.
 */
export function getLotteryDisplayPrizeAmount({
  defaultPrizePool,
  mode,
  pendingDraw,
}: {
  defaultPrizePool: number
  mode: LotteryMode
  pendingDraw: PendingDraw | null | undefined
}): number {
  switch (mode) {
    case 'win':
      return pendingDraw?.result.type === 'won' ? pendingDraw.result.amount : 0
    case 'fail':
      return 0
    default:
      return pendingDraw?.prizePool ?? defaultPrizePool
  }
}

/**
 * Returns the secondary prize line for the current viewer mode.
 */
export function getLotterySecondaryPrizeText({
  freeSpinsPerWinner,
  mode,
  scPrizePool,
}: {
  freeSpinsPerWinner: number
  mode: LotteryMode
  scPrizePool: number
}): string {
  if (mode === 'fail') return 'Better Luck Next Time'
  return `FREE SC ${abbreviateNumber(scPrizePool)} + ${String(freeSpinsPerWinner)} Free Spins`
}

/**
 * Returns the ticket counts that should be displayed for current/draw modes.
 */
export function getLotteryDisplayTicketCounts({
  mode,
  pendingDraw,
  ticketBalance,
}: {
  mode: LotteryMode
  pendingDraw: PendingDraw | null | undefined
  ticketBalance: TicketBalance
}): LotteryDisplayTicketCounts {
  if (pendingDraw && (mode === 'draw' || mode === 'win' || mode === 'fail')) {
    return {
      regularTickets: pendingDraw.ticketsUsed,
      goldenTickets: pendingDraw.goldenTicketsUsed,
    }
  }
  return {
    regularTickets: ticketBalance.regularTickets,
    goldenTickets: ticketBalance.goldenTickets,
  }
}

/**
 * Generate draw target result based on win status.
 */
export function generateDrawTargetResult(
  resultType: string | undefined,
  winPosition: number | undefined,
  rng: RngFunction = Math.random,
): DrawIconState[] {
  if (resultType === 'won' && winPosition != null && winPosition > 0) {
    const winState = WIN_POSITION_ICON_MAP[winPosition] ?? 'default'
    return [winState, winState, winState]
  }

  const matchingIcon = pickRandom(DRAW_ICON_STATES, rng) ?? 'default'
  const otherStates = DRAW_ICON_STATES.filter((state) => state !== matchingIcon)
  const differentIcon = pickRandom(otherStates, rng) ?? 'default'

  return [matchingIcon, matchingIcon, differentIcon]
}

/**
 * Get the primary CTA text for a lottery dialog mode.
 */
export function getLotteryButtonText(mode: LotteryMode): string {
  switch (mode) {
    case 'active':
      return 'PLAY NOW'
    case 'win':
      return 'CLAIM PRIZE'
    case 'fail':
      return 'TRY AGAIN'
    default:
      return 'PLAY NOW'
  }
}

function pickRandom<T>(items: readonly T[], rng: RngFunction): T | undefined {
  return items[Math.floor(rng() * items.length)]
}
