import type { LotteryConfig, TicketBalance } from '@/app/types/lottery'

/** Normalize direct ticket edits to a non-negative whole ticket count. */
export function normalizeTicketAmount(amount: number): number {
  return Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0
}

/** Calculate regular/golden/session ticket accrual for one earning event. */
export function calculateTicketUpdate(tickets: TicketBalance, config: LotteryConfig, amount: number): TicketBalance {
  const newTickets = Math.floor(amount)
  let currentProgress = (tickets.progressToNextTicket || 0) + (amount - newTickets)
  const extraTickets = Math.floor(currentProgress)
  currentProgress -= extraTickets

  const totalNewTickets = newTickets + extraTickets
  const newRegular = tickets.regularTickets + totalNewTickets
  const oldGoldenCount = Math.floor(tickets.regularTickets / config.ticketsPerGolden)
  const newGoldenCount = Math.floor(newRegular / config.ticketsPerGolden)

  return {
    ...tickets,
    regularTickets: newRegular,
    goldenTickets: tickets.goldenTickets + newGoldenCount - oldGoldenCount,
    sessionTickets: tickets.sessionTickets + totalNewTickets,
    progressToNextTicket: currentProgress,
    goldenProgress: (newRegular % config.ticketsPerGolden) / config.ticketsPerGolden,
  }
}

/** Carry golden tickets into the next period as regular tickets and reset period counters. */
export function carryGoldenTickets(tickets: TicketBalance): TicketBalance {
  return {
    regularTickets: tickets.goldenTickets,
    goldenTickets: 0,
    sessionTickets: 0,
    goldenProgress: 0,
    progressToNextTicket: 0,
  }
}
