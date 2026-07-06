import { describe, expect, it } from 'vitest'
import type { LotteryConfig, TicketBalance } from '@/app/types/lottery'
import { calculateTicketUpdate, carryGoldenTickets, normalizeTicketAmount } from './lotteryTicketModel'

const config = {
  ticketsPerGolden: 5,
} as LotteryConfig

const tickets: TicketBalance = {
  regularTickets: 4,
  goldenTickets: 1,
  sessionTickets: 2,
  goldenProgress: 4 / 5,
  progressToNextTicket: 0.75,
}

describe('lotteryTicketModel', () => {
  it('normalizes direct ticket edits to finite non-negative whole tickets', () => {
    expect(normalizeTicketAmount(4.9)).toBe(4)
    expect(normalizeTicketAmount(-2)).toBe(0)
    expect(normalizeTicketAmount(Number.NaN)).toBe(0)
  })

  it('accrues fractional progress and golden-ticket milestones', () => {
    expect(calculateTicketUpdate(tickets, config, 1.5)).toEqual({
      regularTickets: 6,
      goldenTickets: 2,
      sessionTickets: 4,
      goldenProgress: 1 / 5,
      progressToNextTicket: 0.25,
    })
  })

  it('carries golden tickets into the next period as regular tickets', () => {
    expect(carryGoldenTickets(tickets)).toEqual({
      regularTickets: 1,
      goldenTickets: 0,
      sessionTickets: 0,
      goldenProgress: 0,
      progressToNextTicket: 0,
    })
  })
})
