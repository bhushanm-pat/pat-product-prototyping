import { useMemo } from 'react'

import { useStyleSeriesView, type StyleSeriesView } from '@/app/components/style-series/useStyleSeriesView'
import {
  getReturnTicketOptions,
  type ReturnTicketOption,
  type ReturnTicketStyleSeriesInput,
} from '@/app/data/prototypes/returnTicket'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { useDailyBonusData } from '@/app/stores/features/useDailyBonusStore'
import { useFavoriteGamesForBrand } from '@/app/stores/features/useFavoriteGamesStore'
import { useLastGameReentryForBrand, type LastGameReentry } from '@/app/stores/features/useLastGameReentryStore'
import { useReturnTicketForBrand, type ReturnTicket } from '@/app/stores/features/prototypes/useReturnTicketStore'
import type { BrandId } from '@/app/brands/_types'
import type { FavoriteGame } from '@/app/stores/features/useFavoriteGamesStore'
import { deriveReturnTicketViewState, type ReturnTicketViewState } from './returnTicketViewState'

function getStyleSeriesInput(view: StyleSeriesView): ReturnTicketStyleSeriesInput {
  return {
    supported: view.supported,
    qualified: Boolean(view.state?.qualified),
    status: view.state?.status ?? null,
    hasUnseenResults: view.unseenCount > 0 || view.hasUnseenSeries,
    todayDeckTitle: view.todayDeck?.title ?? null,
  }
}

/** Everything the Return Ticket surfaces need to render and act. */
export interface ReturnTicketViewData {
  ticket: ReturnTicket | null
  options: ReturnTicketOption[]
  viewState: ReturnTicketViewState
  styleSeriesView: StyleSeriesView
  lastGame: LastGameReentry | null
  favorites: FavoriteGame[]
}

/**
 * Composes the live inputs behind the Return Ticket planner and derives its
 * view state. Shared by the lobby card (legacy-rail brands) and the MB
 * session-exit prompt so eligibility lives in exactly one place.
 *
 * @param brandId - Active brand.
 * @returns Ticket, options, derived view state, and the raw feature inputs.
 */
export function useReturnTicketViewState(brandId: BrandId): ReturnTicketViewData {
  const ticket = useReturnTicketForBrand(brandId)
  const { canClaim: dailyBonusCanClaim } = useDailyBonusData()
  const styleSeriesView = useStyleSeriesView(brandId)
  const lastGame = useLastGameReentryForBrand(brandId)
  const favorites = useFavoriteGamesForBrand(brandId)
  const { nowMs } = useCurrentTime({ enabled: ticket !== null })

  const options = useMemo(
    () =>
      getReturnTicketOptions(brandId, {
        dailyBonusCanClaim,
        styleSeries: getStyleSeriesInput(styleSeriesView),
        lastGameTitle: lastGame?.game.title ?? null,
        favoriteCount: favorites.length,
        primaryFavoriteTitle: favorites[0]?.title ?? null,
      }),
    [brandId, dailyBonusCanClaim, favorites, lastGame, styleSeriesView],
  )

  const viewState = deriveReturnTicketViewState({ brandId, ticket, options, nowMs })

  return { ticket, options, viewState, styleSeriesView, lastGame, favorites }
}
