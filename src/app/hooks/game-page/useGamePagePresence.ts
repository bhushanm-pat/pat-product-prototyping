import { useEffect } from 'react'
import { useStyleSeriesActions } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { useWelcomeBackActions } from '@/app/stores/features/prototypes/useWelcomeBackStore'
import type { BrandId } from '@/app/brands'

/**
 * Tracks which game is currently on-screen for play-linked prototype systems.
 *
 * @param gameId - Active game code from the route.
 * @param brandId - Active brand.
 */
export function useGamePagePresence(gameId: string | undefined, brandId: BrandId): void {
  const { setStageGame } = useStyleSeriesActions()
  const { checkIn: welcomeBackCheckIn } = useWelcomeBackActions()

  useEffect(() => {
    setStageGame(gameId ?? null)
    welcomeBackCheckIn(brandId, true)

    return () => {
      setStageGame(null)
    }
  }, [brandId, gameId, setStageGame, welcomeBackCheckIn])
}
