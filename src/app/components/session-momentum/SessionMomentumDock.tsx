import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useBrand, useBrandId } from '@/app/brands'
import { CheckoutDialog } from '@/app/components/dialogs/CheckoutDialog'
import { Button } from '@/app/components/ui/Button'
import { buildGameRoute } from '@/app/config/routes'
import { getSessionMomentumFuelOffer } from '@/app/data/prototypes/fuelOffers'
import { getSessionEncoreState, getSessionMomentumSuggestion } from '@/app/data/prototypes/sessionMomentum'

interface SessionMomentumDockProps {
  gameCode: string | undefined
  lastWinAmount: number | null
  spinCount: number
}

/** Shows an after-spin dock with next-game and contextual session fuel actions. */
export function SessionMomentumDock({ gameCode, lastWinAmount, spinCount }: SessionMomentumDockProps) {
  const brand = useBrand()
  const brandId = useBrandId()
  const navigate = useNavigate()
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [isDismissed, setIsDismissed] = useState(false)
  const [isFueled, setIsFueled] = useState(false)
  const suggestion = useMemo(() => getSessionMomentumSuggestion(brandId, gameCode), [brandId, gameCode])
  const encore = useMemo(() => getSessionEncoreState(brandId, spinCount), [brandId, spinCount])
  const offer = useMemo(() => getSessionMomentumFuelOffer(), [])

  useEffect(() => {
    setIsDismissed(false)
  }, [gameCode, spinCount])

  if (!suggestion || spinCount <= 0 || lastWinAmount === null || isDismissed) return null

  const thumbnailBasePath = brand.thumbnailBasePath ?? '/assets/images/game-thumbnails'
  const nextThumbnail = suggestion.nextGame.thumbnailPath ?? `${thumbnailBasePath}/${suggestion.nextGame.code}.webp`
  const didWin = lastWinAmount > 0
  const title = encore?.title ?? (didWin ? 'Hit landed' : 'Keep rhythm')
  const text =
    encore?.text ??
    (didWin
      ? `Last spin returned ${lastWinAmount.toLocaleString()} SC.`
      : 'Last spin settled. Keep the session moving.')

  return (
    <aside
      className='session-momentum'
      data-testid='session-momentum-dock'
      data-encore={encore ? 'true' : undefined}
      data-encore-ready={encore?.isReady ? 'true' : undefined}
      aria-label='Session momentum'
    >
      <div className='session-momentum__top'>
        <img
          src='/assets/images/prototypes/session-momentum/momentum-token.png'
          alt=''
          className='session-momentum__art'
          draggable={false}
          aria-hidden='true'
        />
        <div className='session-momentum__copy'>
          <p className='session-momentum__eyebrow'>{encore?.eyebrow ?? 'Session Momentum'}</p>
          <h2 className='session-momentum__title'>{title}</h2>
          <p className='session-momentum__text'>{text}</p>
        </div>
        <Button
          type='button'
          variant='ghost'
          size='xs'
          className='session-momentum__dismiss'
          data-testid='session-momentum-dismiss'
          aria-label='Dismiss session momentum'
          onClick={() => {
            setIsDismissed(true)
          }}
        >
          Dismiss
        </Button>
      </div>

      <div className='session-momentum__next'>
        <img
          src={nextThumbnail}
          alt={suggestion.nextGame.title}
          className='session-momentum__thumb'
          draggable={false}
          onError={(event) => {
            event.currentTarget.src = brand.logo
          }}
        />
        <div className='session-momentum__next-copy'>
          <p className='session-momentum__next-label'>{suggestion.categoryTitle}</p>
          <p className='session-momentum__next-title'>{suggestion.nextGame.title}</p>
        </div>
        <div className='session-momentum__next-actions'>
          <Button
            type='button'
            variant='ghost'
            size='xs'
            className='session-momentum__next-button'
            data-testid='session-momentum-next'
            onClick={() => {
              void navigate(buildGameRoute(suggestion.nextGame.code, brandId))
            }}
          >
            {encore?.nextActionLabel ?? 'Try next'}
          </Button>
          {encore?.isReady ? (
            <Button
              type='button'
              variant='outline'
              size='sm'
              className='session-momentum__fuel'
              data-testid='session-momentum-keep-spinning'
              onClick={() => {
                setIsDismissed(true)
              }}
            >
              Keep spinning
            </Button>
          ) : isFueled ? (
            <p className='session-momentum__fueled' data-testid='session-momentum-fueled'>
              Session fueled
            </p>
          ) : (
            <Button
              type='button'
              variant='outline'
              size='sm'
              className='session-momentum__fuel'
              data-testid='session-momentum-fuel'
              onClick={() => {
                setIsCheckoutOpen(true)
              }}
            >
              Fuel session
            </Button>
          )}
        </div>
      </div>

      <CheckoutDialog
        isOpen={isCheckoutOpen}
        offer={offer}
        onClose={() => {
          setIsCheckoutOpen(false)
        }}
        onSuccess={() => {
          setIsFueled(true)
        }}
        successTitle='Session fueled'
        successCtaLabel='Back to game'
        successBodyText='Session fueled. Gold Coins are ready in-game.'
        successSmallText={null}
        showLegalText={false}
      />
    </aside>
  )
}
