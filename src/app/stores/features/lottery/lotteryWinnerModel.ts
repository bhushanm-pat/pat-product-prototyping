import { MOCK_LOCATIONS, MOCK_WINNER_NAMES } from '@/app/config/lottery'
import type { UserDrawResult, Winner, WinnerPosition } from '@/app/types/lottery'

type RngFunction = () => number

/** Generate mock winners and the current user's draw result for a lottery draw. */
export function generateMockWinners(
  prizePool: number,
  scPrizePool: number,
  freeSpinsPerWinner: number,
  distribution: number[],
  forceWinPosition: WinnerPosition | null,
  forceLose: boolean,
  userTickets: number,
  rng: RngFunction = Math.random,
): { winners: Winner[]; userResult: UserDrawResult } {
  const winners: Winner[] = distribution.map((percentage, index) => {
    const position = (index + 1) as WinnerPosition
    const isCurrentUser = !forceLose && forceWinPosition === position
    const amount = Math.round(prizePool * (percentage / 100))

    return {
      position,
      displayName: isCurrentUser ? 'You' : (MOCK_WINNER_NAMES[randomIndex(MOCK_WINNER_NAMES.length, rng)] ?? 'Player'),
      amount,
      scAmount: scPrizePool,
      freeSpins: freeSpinsPerWinner,
      isCurrentUser,
      location: isCurrentUser ? undefined : (MOCK_LOCATIONS[randomIndex(MOCK_LOCATIONS.length, rng)] ?? 'Unknown'),
    }
  })

  const userResult = resolveUserDrawResult({
    winners,
    userTickets,
    forceLose,
    forceWinPosition,
    distributionLength: distribution.length,
    rng,
  })

  return { winners, userResult }
}

function getLostResult(userTickets: number): UserDrawResult {
  return { type: 'lost', ticketsUsed: userTickets }
}

function setCurrentUserWinner(winners: Winner[], position: WinnerPosition): Winner | undefined {
  const winner = winners[position - 1]
  if (!winner) return undefined

  const updatedWinner = {
    ...winner,
    displayName: 'You',
    isCurrentUser: true,
    location: undefined,
  }
  winners[position - 1] = updatedWinner
  return updatedWinner
}

function getWinnerResult(position: WinnerPosition, winner: Winner): UserDrawResult {
  return {
    type: 'won',
    position,
    amount: winner.amount,
    scAmount: winner.scAmount,
    freeSpins: winner.freeSpins,
  }
}

function resolvePositionResult(winners: Winner[], position: WinnerPosition, userTickets: number): UserDrawResult {
  const winner = setCurrentUserWinner(winners, position)
  return winner ? getWinnerResult(position, winner) : getLostResult(userTickets)
}

function resolveRandomUserResult(params: {
  winners: Winner[]
  userTickets: number
  forceLose: boolean
  distributionLength: number
  rng: RngFunction
}): UserDrawResult {
  const shouldWin = !params.forceLose && params.rng() < 0.05
  if (!shouldWin) return getLostResult(params.userTickets)

  const position = (randomIndex(params.distributionLength, params.rng) + 1) as WinnerPosition
  return resolvePositionResult(params.winners, position, params.userTickets)
}

function resolveUserDrawResult(params: {
  winners: Winner[]
  userTickets: number
  forceLose: boolean
  forceWinPosition: WinnerPosition | null
  distributionLength: number
  rng: RngFunction
}): UserDrawResult {
  if (params.userTickets === 0) return { type: 'not_participated' }
  if (params.forceLose || params.forceWinPosition === null) return resolveRandomUserResult(params)

  return resolvePositionResult(params.winners, params.forceWinPosition, params.userTickets)
}

function randomIndex(length: number, rng: RngFunction): number {
  return Math.floor(rng() * length)
}
