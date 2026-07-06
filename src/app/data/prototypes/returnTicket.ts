import type { BrandId } from '@/app/brands'
import { isPrototypeTargetBrand } from '@/app/data/prototypes/targetBrands'

export type ReturnTicketType = 'daily-bonus' | 'style-series' | 'last-game' | 'favorites'

export interface ReturnTicketStyleSeriesInput {
  supported: boolean
  qualified: boolean
  status: 'invited' | 'joined' | 'declined' | null
  hasUnseenResults: boolean
  todayDeckTitle: string | null
}

export interface ReturnTicketOptionInput {
  dailyBonusCanClaim: boolean
  styleSeries: ReturnTicketStyleSeriesInput
  lastGameTitle: string | null
  favoriteCount: number
  primaryFavoriteTitle: string | null
}

export interface ReturnTicketOption {
  type: ReturnTicketType
  title: string
  detail: string
  ctaLabel: string
}

/** Returns whether a brand should render the Return Ticket prototype. */
export function isReturnTicketSupportedBrand(brandId: BrandId): boolean {
  return isPrototypeTargetBrand(brandId)
}

/** Returns next local-day boundary for honest next-visit readiness. */
export function getNextReturnTicketDueAt(nowMs: number): number {
  const due = new Date(nowMs)
  due.setHours(24, 0, 0, 0)
  return due.getTime()
}

function getDailyBonusOption(input: ReturnTicketOptionInput): ReturnTicketOption {
  return {
    type: 'daily-bonus',
    title: input.dailyBonusCanClaim ? 'Claim daily bonus' : 'Open daily bonus',
    detail: input.dailyBonusCanClaim ? "Start with today's claim." : 'Start at the daily bonus panel.',
    ctaLabel: input.dailyBonusCanClaim ? 'Claim bonus' : 'Open bonus',
  }
}

function getStyleSeriesOption(input: ReturnTicketStyleSeriesInput): ReturnTicketOption | null {
  if (!input.supported || !input.qualified || input.status === 'declined') return null

  if (input.hasUnseenResults) {
    return {
      type: 'style-series',
      title: 'Style Series results',
      detail: 'Start with your latest stage finish.',
      ctaLabel: 'View results',
    }
  }

  if (input.status === 'invited') {
    return {
      type: 'style-series',
      title: 'Join Style Series',
      detail: "Start with this week's free invite.",
      ctaLabel: 'Join free',
    }
  }

  if (input.status === 'joined') {
    return {
      type: 'style-series',
      title: input.todayDeckTitle ?? 'Style Series',
      detail: "Start with today's stage.",
      ctaLabel: 'Open standings',
    }
  }

  return null
}

function getLastGameOption(title: string | null): ReturnTicketOption | null {
  if (!title) return null

  return {
    type: 'last-game',
    title: 'Resume last game',
    detail: title,
    ctaLabel: 'Resume',
  }
}

function getFavoritesOption(input: ReturnTicketOptionInput): ReturnTicketOption | null {
  if (input.favoriteCount <= 0) return null

  return {
    type: 'favorites',
    title: 'Saved games',
    detail:
      input.favoriteCount === 1
        ? (input.primaryFavoriteTitle ?? '1 saved game')
        : `${input.favoriteCount.toLocaleString()} saved games`,
    ctaLabel: 'Open favorites',
  }
}

/** Builds currently valid Return Ticket options for a brand. */
export function getReturnTicketOptions(brandId: BrandId, input: ReturnTicketOptionInput): ReturnTicketOption[] {
  if (!isReturnTicketSupportedBrand(brandId)) return []

  return [
    getDailyBonusOption(input),
    getStyleSeriesOption(input.styleSeries),
    getLastGameOption(input.lastGameTitle),
    getFavoritesOption(input),
  ].filter((option): option is ReturnTicketOption => option !== null)
}

/** Finds a valid option by ticket type in a current option list. */
export function getReturnTicketOptionByType(
  options: ReturnTicketOption[],
  type: ReturnTicketType,
): ReturnTicketOption | null {
  return options.find((option) => option.type === type) ?? null
}
