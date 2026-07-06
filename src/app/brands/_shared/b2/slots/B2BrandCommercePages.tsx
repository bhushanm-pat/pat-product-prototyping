import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import type { BrandPromotionsPageSlotProps, BrandShopPageSlotProps } from '@/app/brands/_slotTypes'
import { StyleSeriesPromoCard } from '@/app/components/style-series'
import { ShopTile } from '@/app/components/shop/ShopTile/ShopTile'
import { SpecialOffersCarousel } from '@/app/components/shop/SpecialOffersCarousel/SpecialOffersCarousel'
import { Button } from '@/app/components/ui/Button'
import { getPermanentOffersByPrice, getSpecialOffers } from '@/app/data/getShopOffers'
import { B2BrandPageLayout } from './B2BrandChrome'
import type { B2BrandLayoutConfig } from './B2BrandLayoutData'

/**
 * Shared B2 shop page slot.
 */
export function B2BrandShopPage({ config, onBuy }: BrandShopPageSlotProps & { config: B2BrandLayoutConfig }) {
  const specialOffers = useMemo(() => getSpecialOffers(), [])
  const regularOffers = useMemo(() => getPermanentOffersByPrice(), [])

  return (
    <B2BrandPageLayout config={config} title='Gold Coins' showBack activeBottomNav='shop'>
      <div className='shop-page b2-brand-shop-page'>
        <SpecialOffersCarousel offers={specialOffers} onBuy={onBuy} />
        <header className='b2-brand-section-heading'>
          <p className='b2-brand-section-heading__eyebrow'>Shop</p>
          <h1 className='b2-brand-section-heading__title'>Gold Coin Packages</h1>
        </header>
        <div className='shop-page__grid'>
          {regularOffers.map((offer) => (
            <ShopTile key={offer.code} offer={offer} onBuy={onBuy} />
          ))}
        </div>
      </div>
    </B2BrandPageLayout>
  )
}

/**
 * Shared B2 promotions page slot.
 */
export function B2BrandPromotionsPage({
  config,
  promoId,
}: BrandPromotionsPageSlotProps & { config: B2BrandLayoutConfig }) {
  const navigate = useNavigate()
  const specialOffers = useMemo(() => getSpecialOffers(), [])
  const activePromo = config.promotions.find((promo) => promo.id === promoId)

  return (
    <B2BrandPageLayout config={config} title='Promotions' showBack activeBottomNav='home'>
      <div className='b2-brand-promotions-page'>
        {activePromo ? (
          <article className='b2-brand-promo-detail'>
            {activePromo.image ? (
              <img src={activePromo.image} alt={activePromo.title} className='b2-brand-promo-detail__image' />
            ) : null}
            <p className='b2-brand-promo-detail__eyebrow'>{activePromo.eyebrow}</p>
            <h1 className='b2-brand-promo-detail__title'>{activePromo.title}</h1>
            <p className='b2-brand-promo-detail__copy'>{activePromo.copy}</p>
            <Button
              type='button'
              variant='ghost'
              className='b2-brand-promo-detail__cta'
              data-testid={`${config.testIdPrefix}-promotion-cta-${activePromo.id}`}
              onClick={() => {
                void navigate('/gold-coins')
              }}
            >
              {activePromo.cta}
            </Button>
          </article>
        ) : (
          <>
            <section className='b2-brand-promotions-page__specials' aria-label='Special Offers'>
              <SpecialOffersCarousel
                offers={specialOffers}
                onBuy={() => {
                  void navigate('/gold-coins')
                }}
              />
            </section>
            <StyleSeriesPromoCard />
            <section aria-label='Featured Promotions'>
              <h2 className='b2-brand-promotions-page__section-title'>Featured Promotions</h2>
              <ul className='b2-brand-promotions-page__grid'>
                {config.promotions.map((promo) => (
                  <li key={promo.id}>
                    <Button
                      type='button'
                      variant='ghost'
                      className='b2-brand-promotions-page__card'
                      data-testid={`${config.testIdPrefix}-promotion-card-${promo.id}`}
                      onClick={() => {
                        void navigate(`/promotions/${promo.id}`)
                      }}
                    >
                      {promo.image ? (
                        <img src={promo.image} alt={promo.title} className='b2-brand-promotions-page__card-image' />
                      ) : null}
                      <span className='b2-brand-promotions-page__card-eyebrow'>{promo.eyebrow}</span>
                      <span className='b2-brand-promotions-page__card-title'>{promo.title}</span>
                      <span className='b2-brand-promotions-page__card-copy'>{promo.copy}</span>
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </B2BrandPageLayout>
  )
}
