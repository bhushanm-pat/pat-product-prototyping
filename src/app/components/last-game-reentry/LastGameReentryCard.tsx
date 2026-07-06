import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useBrand, useBrandId } from '@/app/brands'
import { CheckoutDialog } from '@/app/components/dialogs/CheckoutDialog'
import { Button } from '@/app/components/ui/Button'
import { buildGameRoute } from '@/app/config/routes'
import { getLastGameReentryFuelOffer } from '@/app/data/prototypes/fuelOffers'
import {
  isLastGameReentrySupported,
  useLastGameReentryActions,
  useLastGameReentryForBrand,
} from '@/app/stores/features/useLastGameReentryStore'

function formatSetupCopy(lineCount: number, betPerLine: number, totalBet: number): string {
  return `Last setup: ${lineCount.toLocaleString()} lines x ${betPerLine.toLocaleString()} SC. ${totalBet.toLocaleString()} SC total.`
}

function formatResultCopy(lastWinAmount: number | null): string {
  if (lastWinAmount === null) return 'Recent result recorded.'
  if (lastWinAmount > 0) return `Recent result: +${lastWinAmount.toLocaleString()} SC.`
  return 'Recent result: no win.'
}

/** Shows a lobby re-entry card for the last actual game session. */
export function LastGameReentryCard() {
  const brand = useBrand()
  const brandId = useBrandId()
  const navigate = useNavigate()
  const lastGame = useLastGameReentryForBrand(brandId)
  const { clearLastGame, markFueled } = useLastGameReentryActions()
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const offer = useMemo(() => getLastGameReentryFuelOffer(), [])

  if (!isLastGameReentrySupported(brandId) || !lastGame) return null

  const thumbnailBasePath = brand.thumbnailBasePath ?? '/assets/images/game-thumbnails'
  const thumbnailSrc = lastGame.game.thumbnailPath ?? `${thumbnailBasePath}/${lastGame.game.code}.webp`
  const setupCopy = formatSetupCopy(lastGame.lineCount, lastGame.betPerLine, lastGame.totalBet)
  const resultCopy = formatResultCopy(lastGame.lastWinAmount)

  return (
    <section className='last-game-reentry' data-testid='last-game-reentry-card' aria-label='Last game'>
      <div className='last-game-reentry__media'>
        <img
          src={thumbnailSrc}
          alt=''
          className='last-game-reentry__thumb'
          draggable={false}
          onError={(event) => {
            event.currentTarget.src = brand.logo
          }}
        />
      </div>

      <div className='last-game-reentry__content'>
        <div className='last-game-reentry__top'>
          <div className='last-game-reentry__copy'>
            <p className='last-game-reentry__eyebrow'>Back to game</p>
            <h2 className='last-game-reentry__title'>{lastGame.game.title}</h2>
            <p className='last-game-reentry__text'>
              {setupCopy} {resultCopy}
            </p>
          </div>
          <Button
            type='button'
            variant='ghost'
            size='xs'
            className='last-game-reentry__dismiss'
            data-testid='last-game-reentry-dismiss'
            aria-label='Dismiss last game'
            onClick={() => {
              clearLastGame(brandId)
            }}
          >
            Dismiss
          </Button>
        </div>

        <div className='last-game-reentry__actions'>
          <Button
            type='button'
            variant='cta'
            size='sm'
            className='last-game-reentry__resume'
            data-testid='last-game-reentry-resume'
            onClick={() => {
              void navigate(buildGameRoute(lastGame.game.code, brandId))
            }}
          >
            Resume
          </Button>
          <Button
            type='button'
            variant='outline'
            size='sm'
            className='last-game-reentry__fuel'
            data-testid='last-game-reentry-fuel'
            onClick={() => {
              setIsCheckoutOpen(true)
            }}
          >
            Top up
          </Button>
        </div>

        {lastGame.fueledAt !== null ? (
          <p className='last-game-reentry__fueled' data-testid='last-game-reentry-fueled'>
            Top-up ready for this game.
          </p>
        ) : null}
      </div>

      <CheckoutDialog
        isOpen={isCheckoutOpen}
        offer={offer}
        onClose={() => {
          setIsCheckoutOpen(false)
        }}
        onSuccess={() => {
          markFueled(brandId)
        }}
        successTitle='Top-up ready'
        successCtaLabel='Back to lobby'
        successBodyText='Gold Coins are ready for this game.'
        successSmallText={null}
        showLegalText={false}
      />
    </section>
  )
}
