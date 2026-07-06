/**
 * Lobby re-entry demo controls: seed and clear the Last Game Re-entry card
 * and the Favorite Hotlist using real lobby catalog games.
 */

import React from 'react'
import type { BrandId } from '@/app/brands/_types'
import { getLobbyGames } from '@/app/data/getLobbyGames'
import {
  isFavoriteHotlistSupported,
  useFavoriteGameActions,
  useFavoriteGamesForBrand,
} from '@/app/stores/features/useFavoriteGamesStore'
import {
  getSpinsLeft,
  isLastGameReentrySupported,
  useLastGameReentryActions,
  useLastGameReentryForBrand,
} from '@/app/stores/features/useLastGameReentryStore'
import { Button } from '@/demo-ui/components/ui/Button'
import { LabFeaturePanel } from '@/demo-ui/components/sections/prototype-lab/LabFeaturePanel'

interface ReentryLabProps {
  brandId: BrandId
}

/**
 * Renders demo controls for the lobby re-entry prototypes.
 *
 * @returns Prototype Lab block for Last Game Re-entry + Favorite Hotlist.
 */
export const ReentryLab: React.FC<ReentryLabProps> = ({ brandId }) => {
  const lastGame = useLastGameReentryForBrand(brandId)
  const favorites = useFavoriteGamesForBrand(brandId)
  const { recordLastGame, clearLastGame } = useLastGameReentryActions()
  const { addFavorite, reset: resetFavorites } = useFavoriteGameActions()
  const supported = isLastGameReentrySupported(brandId) && isFavoriteHotlistSupported(brandId)

  const seedLastGame = () => {
    const game = getLobbyGames(brandId)[0]
    if (!game) return
    recordLastGame(brandId, {
      game,
      lineCount: 5,
      betPerLine: 0.2,
      totalBet: 1,
      spinsLeft: getSpinsLeft(950, 1),
      spinCount: 12,
      lastWinAmount: 4.2,
    })
  }

  const seedFavorites = () => {
    for (const game of getLobbyGames(brandId).slice(0, 3)) {
      addFavorite(brandId, game)
    }
  }

  return (
    <LabFeaturePanel
      title={`Lobby Re-entry — ${brandId}`}
      rows={[
        {
          label: 'Last game',
          value: !supported ? 'unsupported brand' : (lastGame?.game.title ?? 'none'),
        },
        { label: 'Favorites', value: supported ? String(favorites.length) : '—' },
      ]}
    >
      <Button variant='primary' data-testid='lab-reentry-seed-last-game' disabled={!supported} onClick={seedLastGame}>
        Seed last game
      </Button>
      <Button
        variant='secondary'
        data-testid='lab-reentry-seed-favorites'
        disabled={!supported}
        onClick={seedFavorites}
      >
        Seed favorites
      </Button>
      <Button
        variant='secondary'
        data-testid='lab-reentry-clear'
        disabled={!supported}
        onClick={() => {
          clearLastGame(brandId)
          resetFavorites()
        }}
      >
        Clear re-entry state
      </Button>
    </LabFeaturePanel>
  )
}
