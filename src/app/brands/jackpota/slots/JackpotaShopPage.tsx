import { useMemo } from 'react'
import { Info } from 'lucide-react'
import { m as MotionEl } from 'motion/react'

import type { BrandShopPageSlotProps } from '@/app/brands/_slotTypes'
import { SpecialOffersCarousel } from '@/app/components/shop/SpecialOffersCarousel/SpecialOffersCarousel'
import { ShopTile } from '@/app/components/shop/ShopTile/ShopTile'
import { getPermanentOffersByPrice, getSpecialOffers } from '@/app/data/getShopOffers'

import { JackpotaPageLayout } from './JackpotaLayout'

/**
 * Renders the Jackpota Shop Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function JackpotaShopPage({ onBuy }: BrandShopPageSlotProps) {
  const specialOffers = useMemo(() => getSpecialOffers(), [])
  const regularOffers = useMemo(() => getPermanentOffersByPrice(), [])

  return (
    <JackpotaPageLayout title='Gold Coins' showBack activeBottomNav='shop'>
      <div className='shop-page jackpota-shop-page'>
        <SpecialOffersCarousel offers={specialOffers} onBuy={onBuy} />

        <header className='shop-page__header'>
          <h1 className='shop-page__title'>Gold Coin Packages</h1>
          <MotionEl.button className='shop-page__info-btn' aria-label='Free SC info'>
            <span>Free SC</span>
            <Info size={16} />
          </MotionEl.button>
        </header>

        <div className='shop-page__grid'>
          {regularOffers.map((offer) => (
            <ShopTile key={offer.code} offer={offer} onBuy={onBuy} />
          ))}
        </div>
      </div>
    </JackpotaPageLayout>
  )
}

export default JackpotaShopPage
