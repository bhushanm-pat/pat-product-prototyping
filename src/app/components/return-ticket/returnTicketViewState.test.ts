import { describe, expect, it } from 'vitest'

import type { ReturnTicketOption } from '@/app/data/prototypes/returnTicket'
import type { ReturnTicket } from '@/app/stores/features/prototypes/useReturnTicketStore'
import { deriveReturnTicketViewState } from './returnTicketViewState'

const NOW = Date.UTC(2026, 5, 7, 12)

const DAILY_BONUS_OPTION: ReturnTicketOption = {
  type: 'daily-bonus',
  title: 'Claim daily bonus',
  detail: "Start with today's claim.",
  ctaLabel: 'Claim bonus',
}

function createTicket(overrides: Partial<ReturnTicket> = {}): ReturnTicket {
  return {
    type: 'daily-bonus',
    label: 'Claim daily bonus',
    createdAt: NOW - 86_400_000,
    dueAt: NOW + 60_000,
    fulfilledAt: null,
    ...overrides,
  }
}

describe('deriveReturnTicketViewState', () => {
  it('suppresses unsupported brands and empty planner states', () => {
    expect(
      deriveReturnTicketViewState({
        brandId: 'playfame',
        ticket: null,
        options: [DAILY_BONUS_OPTION],
        nowMs: NOW,
      }).shouldRender,
    ).toBe(false)

    expect(
      deriveReturnTicketViewState({
        brandId: 'megabonanza',
        ticket: null,
        options: [],
        nowMs: NOW,
      }).shouldRender,
    ).toBe(false)
  })

  it('derives planner copy when no ticket exists', () => {
    const state = deriveReturnTicketViewState({
      brandId: 'megabonanza',
      ticket: null,
      options: [DAILY_BONUS_OPTION],
      nowMs: NOW,
    })

    expect(state).toMatchObject({
      shouldRender: true,
      stateLabel: 'planner',
      title: 'Pick your next first stop',
      text: 'Set one lobby path for next visit.',
    })
  })

  it('derives planned copy before due time', () => {
    const state = deriveReturnTicketViewState({
      brandId: 'megabonanza',
      ticket: createTicket(),
      options: [DAILY_BONUS_OPTION],
      nowMs: NOW,
    })

    expect(state).toMatchObject({
      ready: false,
      repairing: false,
      stateLabel: 'planned',
      title: 'Next visit is set',
      text: 'Claim daily bonus set for next visit.',
    })
  })

  it('derives ready copy when due ticket still has a valid option', () => {
    const state = deriveReturnTicketViewState({
      brandId: 'megabonanza',
      ticket: createTicket({ dueAt: NOW - 1 }),
      options: [DAILY_BONUS_OPTION],
      nowMs: NOW,
    })

    expect(state).toMatchObject({
      currentOption: DAILY_BONUS_OPTION,
      ready: true,
      repairing: false,
      stateLabel: 'ready',
      title: 'Return ticket ready',
      text: 'Start with Claim daily bonus.',
    })
  })

  it('derives repair state when due ticket destination disappeared', () => {
    const state = deriveReturnTicketViewState({
      brandId: 'megabonanza',
      ticket: createTicket({ type: 'style-series', label: 'Style Series results', dueAt: NOW - 1 }),
      options: [DAILY_BONUS_OPTION],
      nowMs: NOW,
    })

    expect(state).toMatchObject({
      currentOption: null,
      ready: true,
      repairing: true,
      stateLabel: 'repair',
      title: 'Pick a new ticket',
      text: 'That path changed since you set it.',
    })
  })
})
