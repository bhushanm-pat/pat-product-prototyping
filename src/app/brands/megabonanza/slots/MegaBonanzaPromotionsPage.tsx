import { useNavigate } from 'react-router-dom'

import type { BrandPromotionsPageSlotProps } from '@/app/brands/_slotTypes'
import { TownEventsPromoSection } from '@/app/components/frontier-trail'
import { MBPageLayout } from '@/app/components/layout/megabonanza/MBPageLayout'
import { StyleSeriesPromoCard } from '@/app/components/style-series'
import { Button } from '@/app/components/ui/Button'
import { buildGameRoute } from '@/app/config/routes'

interface MegaBonanzaPromo {
  id: string
  title: string
  image: string
  description: string
  href: string
  cta: string
  isNew: boolean
  playGameCode?: string
}

const MB_PROMOS: readonly MegaBonanzaPromo[] = [
  {
    id: 'power-chance-jackpot',
    title: 'Playson - Power Chance Jackpot',
    image: '/assets/images/megabonanza/promotions/playson-power-chance-jackpot.webp',
    description: 'Play eligible Playson games for a chance at featured Power Chance Jackpot rewards.',
    href: '/promotions/power-chance-jackpot',
    cta: 'Play now',
    playGameCode: 'pls_royal_coins_2_hold_and_win',
    isNew: true,
  },
  {
    id: 'jackpot',
    title: 'SC Mega Jackpot',
    image: '/assets/images/megabonanza/promotions/mega-jackpots.webp',
    description: 'Opt in and play eligible games for a shot at MegaBonanza jackpot prizes.',
    href: '/promotions/jackpot',
    cta: 'Play now',
    playGameCode: 'pls_lion_gems_hold_and_win',
    isNew: true,
  },
  {
    id: 'follow-us',
    title: 'Follow Us',
    image: '/assets/images/megabonanza/promotions/follow-us.webp',
    description: 'Follow MegaBonanza channels for promotion reminders, reward drops, and new game announcements.',
    href: '/promotions/follow-us',
    cta: 'View Promotion',
    isNew: true,
  },
] as const

/**
 * MegaBonanza logged-in SC-mode promotions baseline.
 *
 * Production uses builder promo previews and logged-in special offers. This
 * mock keeps that structure with local MB banner assets.
 *
 * @param props - Route params for the current promotion page
 * @returns MegaBonanza promotions page slot content
 *
 * @example
 * ```tsx
 * <MegaBonanzaPromotionsPage promoId='mega-jackpot' />
 * ```
 */
export function MegaBonanzaPromotionsPage({ promoId }: BrandPromotionsPageSlotProps) {
  const navigate = useNavigate()
  const activePromo = MB_PROMOS.find((promo) => promo.id === promoId)
  const activePromoGameCode = activePromo?.playGameCode ?? null
  const activePromoHref =
    activePromoGameCode !== null ? buildGameRoute(activePromoGameCode, 'megabonanza') : (activePromo?.href ?? null)

  return (
    <MBPageLayout title='Promotions' showBack>
      <div className='mb-promotions-page'>
        {!activePromo && <h1 className='mb-promotions-page__title'>Top Offers and Promos</h1>}

        {activePromo ? (
          <article className='mb-promotions-page__detail'>
            <img src={activePromo.image} alt='' className='mb-promotions-page__detail-img' />
            <div className='mb-promotions-page__detail-body'>
              <p className='mb-promotions-page__eyebrow'>Featured Promotion</p>
              <h2 className='mb-promotions-page__detail-title'>{activePromo.title}</h2>
              <p className='mb-promotions-page__copy'>{activePromo.description}</p>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='mb-promotions-page__cta'
                data-testid='mb-promotion-detail-cta'
                onClick={() => {
                  if (activePromoHref) {
                    void navigate(activePromoHref)
                  }
                }}
              >
                {activePromo.cta}
              </Button>
            </div>
          </article>
        ) : (
          <>
            <section className='mb-promotions-page__specials' aria-label='Special Offers'>
              <div className='mb-promotions-page__top-offer-rail'>
                <article className='mb-promotions-page__top-offer-card mb-promotions-page__top-offer-card--purchase'>
                  <div className='mb-promotions-page__top-offer-head'>
                    <img
                      src='/assets/images/megabonanza/promotions/coin_large.png'
                      alt='Coin'
                      className='mb-promotions-page__top-offer-coin'
                    />
                    <div className='mb-promotions-page__top-offer-head-text'>
                      <p className='mb-promotions-page__top-offer-free'>Free</p>
                      <p className='mb-promotions-page__top-offer-sc'>SC 25</p>
                    </div>
                  </div>
                  <h2 className='mb-promotions-page__top-offer-title'>Mega 1st Purchase Offer</h2>
                  <p className='mb-promotions-page__top-offer-gc'>50,000 Gold Coins</p>
                  <Button
                    type='button'
                    variant='ghost'
                    className='mb-promotions-page__top-offer-cta'
                    data-testid='mb-promotions-top-offer-cta'
                    onClick={() => {
                      void navigate('/gold-coins')
                    }}
                  >
                    Get Now for $9.99
                  </Button>
                  <p className='mb-promotions-page__top-offer-addon-title'>Free Add-Ons</p>
                  <div className='mb-promotions-page__top-offer-addon'>
                    <img src='/assets/images/megabonanza/menu/sc_coin.svg' alt='' />
                    <span>SC 25.00</span>
                  </div>
                  <div className='mb-promotions-page__top-offer-addon'>
                    <img src='/assets/images/megabonanza/promotions/chat_bubble.svg' alt='' />
                    <span>Live Chat Access</span>
                  </div>
                </article>

                <article className='mb-promotions-page__top-offer-card mb-promotions-page__top-offer-card--recommend'>
                  <img
                    src='/assets/images/megabonanza/promotions/recommend-us-id.png'
                    alt='recommend us'
                    className='mb-promotions-page__top-offer-recommend-img'
                  />
                  <h2 className='mb-promotions-page__top-offer-title mb-promotions-page__top-offer-title--recommend'>
                    Recommend Us
                  </h2>
                  <Button type='button' variant='ghost' className='mb-promotions-page__top-offer-copy'>
                    <img src='/assets/images/megabonanza/promotions/copy_link_item.svg' alt='' />
                    <span>Copy Link</span>
                  </Button>
                  <div className='mb-promotions-page__top-offer-addon mb-promotions-page__top-offer-addon--recommend'>
                    <img src='/assets/images/megabonanza/menu/sc_coin.svg' alt='' />
                    <span>Up to SC 65 for 1 referred friend</span>
                  </div>
                </article>
              </div>
            </section>

            <TownEventsPromoSection />

            <StyleSeriesPromoCard />

            <section aria-label='Featured Promotions'>
              <h2 className='mb-promotions-page__section-title'>Featured Promotions</h2>
              <ul className='mb-promotions-page__grid'>
                {MB_PROMOS.map((promo) => (
                  <li key={promo.id}>
                    <Button
                      data-testid='mb-promotions-preview'
                      type='button'
                      variant='ghost'
                      className='mb-promotions-page__card'
                      onClick={() => {
                        void navigate(`/promotions/${promo.id}`)
                      }}
                      aria-label={promo.title}
                    >
                      {promo.isNew && (
                        <img
                          src='/assets/images/megabonanza/common/banner_new_bg.svg'
                          alt='New'
                          className='mb-promotions-page__card-badge'
                        />
                      )}
                      <img src={promo.image} alt={promo.title} className='mb-promotions-page__card-img' />
                      <span className='sr-only'>{promo.title}</span>
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </MBPageLayout>
  )
}

export default MegaBonanzaPromotionsPage
