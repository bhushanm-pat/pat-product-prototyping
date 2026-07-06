import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useBrand, useBrandId } from '@/app/brands'
import { CheckoutDialog } from '@/app/components/dialogs/CheckoutDialog'
import { Button } from '@/app/components/ui/Button'
import { buildGameRoute } from '@/app/config/routes'
import { getSearchRescueFuelOffer } from '@/app/data/prototypes/fuelOffers'
import { getSearchRescueSet } from '@/app/data/prototypes/searchRescue'

interface SearchRescueProps {
  query: string
}

/** Replaces a dead no-results search state with real game suggestions. */
export function SearchRescue({ query }: SearchRescueProps) {
  const brand = useBrand()
  const brandId = useBrandId()
  const navigate = useNavigate()
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [isFueled, setIsFueled] = useState(false)
  const rescue = useMemo(() => getSearchRescueSet(brandId, query), [brandId, query])
  const offer = useMemo(() => getSearchRescueFuelOffer(), [])
  const thumbnailBasePath = brand.thumbnailBasePath ?? '/assets/images/game-thumbnails'

  if (!rescue || rescue.games.length === 0) return null

  const primaryGame = rescue.games[0]
  if (!primaryGame) return null

  const handlePlay = (gameCode = primaryGame.code) => {
    void navigate(buildGameRoute(gameCode, brandId))
  }

  return (
    <section className='search-rescue' data-testid='search-rescue' aria-label='Search rescue'>
      <div className='search-rescue__header'>
        <div className='search-rescue__copy'>
          <p className='search-rescue__eyebrow'>Search Rescue</p>
          <h2 className='search-rescue__title'>No exact match</h2>
          <p className='search-rescue__text'>
            <span className='search-rescue__query'>"{rescue.query}"</span> missed. Try a fresh set from {brand.label}.
          </p>
        </div>
      </div>

      <div className='search-rescue__games' aria-label='Rescue games'>
        {rescue.games.map((game) => {
          const src = game.thumbnailPath ?? `${thumbnailBasePath}/${game.code}.webp`

          return (
            <Button
              key={game.code}
              type='button'
              variant='ghost'
              className='search-rescue__game'
              data-testid={`search-rescue-game-${game.code}`}
              onClick={() => {
                handlePlay(game.code)
              }}
            >
              <img
                src={src}
                alt={game.title}
                className='search-rescue__game-image'
                draggable={false}
                onError={(event) => {
                  event.currentTarget.classList.add('search-rescue__game-image--fallback')
                  event.currentTarget.src = brand.logo
                }}
              />
              <span className='search-rescue__game-title'>{game.title}</span>
            </Button>
          )
        })}
      </div>

      <div className='search-rescue__actions'>
        <Button
          type='button'
          variant='cta'
          size='sm'
          className='search-rescue__play'
          data-testid='search-rescue-play'
          onClick={() => {
            handlePlay()
          }}
        >
          Play rescue pick
        </Button>
        <Button
          type='button'
          variant='outline'
          size='sm'
          className='search-rescue__fuel'
          data-testid='search-rescue-fuel'
          onClick={() => {
            setIsCheckoutOpen(true)
          }}
        >
          Fuel set
        </Button>
      </div>

      {isFueled ? (
        <p className='search-rescue__fueled' data-testid='search-rescue-fueled'>
          Rescue set fueled. Pick a game.
        </p>
      ) : null}

      <CheckoutDialog
        isOpen={isCheckoutOpen}
        offer={offer}
        onClose={() => {
          setIsCheckoutOpen(false)
        }}
        onSuccess={() => {
          setIsFueled(true)
        }}
        successTitle='Rescue fueled'
        successCtaLabel='Back to search'
        successBodyText='Rescue set fueled. Pick a game.'
        successSmallText={null}
        showLegalText={false}
      />
    </section>
  )
}
