import { describe, expect, it } from 'vitest'

import {
  getNextReturnTicketDueAt,
  getReturnTicketOptionByType,
  getReturnTicketOptions,
  isReturnTicketSupportedBrand,
  type ReturnTicketOptionInput,
} from '@/app/data/prototypes/returnTicket'

const BASE_INPUT: ReturnTicketOptionInput = {
  dailyBonusCanClaim: true,
  styleSeries: {
    supported: false,
    qualified: false,
    status: null,
    hasUnseenResults: false,
    todayDeckTitle: null,
  },
  lastGameTitle: null,
  favoriteCount: 0,
  primaryFavoriteTitle: null,
}

describe('returnTicket data helpers', () => {
  it('supports exactly target brands', () => {
    expect(isReturnTicketSupportedBrand('megabonanza')).toBe(true)
    expect(isReturnTicketSupportedBrand('jackpota')).toBe(true)
    expect(isReturnTicketSupportedBrand('spindoo')).toBe(true)
    expect(isReturnTicketSupportedBrand('ace')).toBe(true)
    expect(isReturnTicketSupportedBrand('playfame')).toBe(false)
  })

  it('sets due time to next local midnight', () => {
    const now = new Date('2026-06-06T21:30:00').getTime()
    const due = new Date(getNextReturnTicketDueAt(now))

    expect(due.getFullYear()).toBe(2026)
    expect(due.getMonth()).toBe(5)
    expect(due.getDate()).toBe(7)
    expect(due.getHours()).toBe(0)
    expect(due.getMinutes()).toBe(0)
    expect(due.getSeconds()).toBe(0)
  })

  it('always offers daily bonus on target brands with honest claim copy', () => {
    const claimable = getReturnTicketOptions('megabonanza', BASE_INPUT)
    expect(getReturnTicketOptionByType(claimable, 'daily-bonus')).toMatchObject({
      title: 'Claim daily bonus',
      ctaLabel: 'Claim bonus',
    })

    const openOnly = getReturnTicketOptions('megabonanza', { ...BASE_INPUT, dailyBonusCanClaim: false })
    expect(getReturnTicketOptionByType(openOnly, 'daily-bonus')).toMatchObject({
      title: 'Open daily bonus',
      ctaLabel: 'Open bonus',
    })
  })

  it('adds only currently valid destination options', () => {
    const options = getReturnTicketOptions('ace', {
      ...BASE_INPUT,
      styleSeries: {
        supported: true,
        qualified: true,
        status: 'joined',
        hasUnseenResults: false,
        todayDeckTitle: 'Fast Spins',
      },
      lastGameTitle: 'Buffalo Blitz',
      favoriteCount: 2,
      primaryFavoriteTitle: 'Wolf Gold',
    })

    expect(options.map((option) => option.type)).toEqual(['daily-bonus', 'style-series', 'last-game', 'favorites'])
    expect(getReturnTicketOptionByType(options, 'style-series')).toMatchObject({
      title: 'Fast Spins',
      ctaLabel: 'Open standings',
    })
  })

  it('suppresses declined style series and unsupported brands', () => {
    const declined = getReturnTicketOptions('spindoo', {
      ...BASE_INPUT,
      styleSeries: {
        supported: true,
        qualified: true,
        status: 'declined',
        hasUnseenResults: false,
        todayDeckTitle: 'Classic Chill',
      },
    })

    expect(getReturnTicketOptionByType(declined, 'style-series')).toBeNull()
    expect(getReturnTicketOptions('playfame', BASE_INPUT)).toEqual([])
  })
})
