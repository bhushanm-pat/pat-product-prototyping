import { useNavigate } from 'react-router-dom'

import type { BrandPromotionsPageSlotProps } from '@/app/brands/_slotTypes'
import { StyleSeriesPromoCard } from '@/app/components/style-series'
import { Button } from '@/app/components/ui/Button'
import { buildGameRoute } from '@/app/config/routes'

import { JackpotaPageLayout } from './JackpotaLayout'

interface JackpotaPromo {
  id: string
  title: string
  image: string
  href: string
  description: string
  cta: string
  playGameCode?: string
}

const JACKPOTA_PROMOS: readonly JackpotaPromo[] = [
  {
    id: 'jackpota-hunt',
    title: 'Jackpota Hunt',
    image: '/assets/images/jackpota/banners/jackpota-hunt.png',
    href: '/promotions/jackpota-hunt',
    description: 'Join the featured hunt, play eligible Jackpota games, and track limited-time coin prize moments.',
    cta: 'Play now',
    playGameCode: 'boom_68a6e22635f01e30635287bb',
  },
  {
    id: 'refer-friend',
    title: 'Refer a friend',
    image: '/assets/images/jackpota/banners/refer-friend.png',
    href: '/refer-friend',
    description: 'Invite friends to Jackpota and follow referral rewards from your account hub.',
    cta: 'Invite Friends',
  },
  {
    id: 'social',
    title: 'Free coins giveaways',
    image: '/assets/images/jackpota/banners/free-coins-giveaways.png',
    href: '/promotions/social',
    description: 'Check the latest free coin giveaways and limited-time social bonus events.',
    cta: 'See Giveaways',
  },
  {
    id: 'first-time-sc-offer',
    title: 'First time SC offer',
    image: '/assets/images/jackpota/banners/first-time-sc-offer.png',
    href: '/gold-coins',
    description: 'Review the first-time SC offer and pick a Gold Coin package when you are ready.',
    cta: 'Get Coins',
  },
  {
    id: 'free-coins',
    title: 'Free coins everyday',
    image: '/assets/images/jackpota/banners/hp-free-banner.png',
    href: '/promotions',
    description: 'Return daily to check free coin opportunities and Jackpota reward reminders.',
    cta: 'View Rewards',
  },
] as const

/**
 * Renders the Jackpota Promotions Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function JackpotaPromotionsPage({ promoId }: BrandPromotionsPageSlotProps) {
  const navigate = useNavigate()
  const activePromo = JACKPOTA_PROMOS.find((promo) => promo.id === promoId)
  const activePromoGameCode = activePromo?.playGameCode ?? null
  const activePromoHref =
    activePromoGameCode !== null ? buildGameRoute(activePromoGameCode, 'jackpota') : (activePromo?.href ?? null)

  return (
    <JackpotaPageLayout title='Promotions' showBack>
      <div className='jackpota-promotions-page'>
        {activePromo ? (
          <article className='jackpota-promotions-page__detail'>
            <img src={activePromo.image} alt={activePromo.title} className='jackpota-promotions-page__detail-img' />
            <div className='jackpota-promotions-page__detail-body'>
              <h1 className='jackpota-promotions-page__title'>{activePromo.title}</h1>
              <p className='jackpota-promotions-page__copy'>{activePromo.description}</p>
              <Button
                data-testid='jackpota-promotion-open'
                type='button'
                variant='ghost'
                size='sm'
                className='jackpota-promotions-page__cta'
                onClick={() => {
                  if (activePromoHref) {
                    void navigate(activePromoHref)
                  }
                }}
              >
                <span>{activePromo.cta}</span>
              </Button>
            </div>
          </article>
        ) : (
          <>
            <StyleSeriesPromoCard />
            <ul className='jackpota-promotions-page__grid'>
              {JACKPOTA_PROMOS.map((promo) => (
                <li key={promo.id}>
                  <Button
                    data-testid='jackpota-promotion-card'
                    type='button'
                    variant='ghost'
                    size='xs'
                    className='jackpota-promotions-page__card'
                    onClick={() => {
                      void navigate(promo.href)
                    }}
                  >
                    <img src={promo.image} alt={promo.title} className='jackpota-promotions-page__card-img' />
                    <span className='jackpota-promotions-page__card-title'>{promo.title}</span>
                  </Button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </JackpotaPageLayout>
  )
}

export default JackpotaPromotionsPage
