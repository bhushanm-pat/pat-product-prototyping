import { useNavigate } from 'react-router-dom'

import { useBrand } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { buildFavoritesRoute, buildGameRoute, buildGoldCoinsRoute } from '@/app/config/routes'
import { isFavoriteHotlistSupported, useFavoriteGamesForBrand } from '@/app/stores/features/useFavoriteGamesStore'

/**
 * Renders a lobby return path for saved non-PlayFame games.
 *
 * @returns Saved-game hotlist when the active brand has favorites.
 */
export function FavoriteHotlist() {
  const brand = useBrand()
  const navigate = useNavigate()
  const favorites = useFavoriteGamesForBrand(brand.id)

  if (!isFavoriteHotlistSupported(brand.id) || favorites.length === 0) return null

  const primaryGame = favorites[0]
  if (!primaryGame) return null

  const thumbnailBasePath = brand.thumbnailBasePath ?? '/assets/images/game-thumbnails'

  const handlePlaySaved = () => {
    void navigate(buildGameRoute(primaryGame.code, brand.id))
  }

  const handleFuelStack = () => {
    void navigate(buildGoldCoinsRoute(brand.id))
  }

  return (
    <section className='favorite-hotlist' data-testid='favorite-hotlist' aria-label='Saved game stack'>
      <div className='favorite-hotlist__header'>
        <div className='favorite-hotlist__copy'>
          <p className='favorite-hotlist__eyebrow'>Saved stack</p>
          <h2 className='favorite-hotlist__title'>{primaryGame.title}</h2>
          <p className='favorite-hotlist__text'>Your saved games are ready when you are.</p>
        </div>
        <button
          type='button'
          className='favorite-hotlist__view'
          data-testid='favorite-hotlist-view-all'
          onClick={() => {
            void navigate(buildFavoritesRoute(brand.id))
          }}
        >
          View all
        </button>
      </div>

      <div className='favorite-hotlist__body'>
        <div className='favorite-hotlist__stack' aria-hidden='true'>
          {favorites.slice(0, 3).map((game, index) => (
            <img
              key={`${game.code}-${String(index)}`}
              src={game.thumbnailPath ?? `${thumbnailBasePath}/${game.code}.webp`}
              alt=''
              className='favorite-hotlist__thumb'
              draggable={false}
            />
          ))}
        </div>
        <div className='favorite-hotlist__actions'>
          <Button
            type='button'
            variant='cta'
            size='sm'
            data-testid='favorite-hotlist-play'
            className='favorite-hotlist__play'
            onClick={handlePlaySaved}
          >
            Play saved
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            data-testid='favorite-hotlist-fuel'
            className='favorite-hotlist__fuel'
            onClick={handleFuelStack}
          >
            Fuel stack
          </Button>
        </div>
      </div>
    </section>
  )
}
