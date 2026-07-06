import { useMemo } from 'react'
import { Info } from 'lucide-react'
import { m as MotionEl } from 'motion/react'

import type { BrandShopPageSlotProps } from '@/app/brands/_slotTypes'
import { PlayFamePageShell } from '@/app/brands/playfame/slots/PlayFamePageShell'
import { WalletWidget } from '@/app/components/layout/WalletWidget'
import { SpecialOffersCarousel } from '@/app/components/shop/SpecialOffersCarousel/SpecialOffersCarousel'
import { ShopTile } from '@/app/components/shop/ShopTile/ShopTile'
import { getPermanentOffersByPrice, getSpecialOffers } from '@/app/data/getShopOffers'

/**
 * Renders the Play Fame Shop Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function PlayFameShopPage({ onBuy }: BrandShopPageSlotProps) {
  const specialOffers = useMemo(() => getSpecialOffers(), [])
  const regularOffers = useMemo(() => getPermanentOffersByPrice(), [])

  return (
    <PlayFamePageShell title='Get Coins' showBack rightElement={<WalletWidget />} activeNav='shop'>
      <div className='shop-page'>
        <SpecialOffersCarousel offers={specialOffers} onBuy={onBuy} />

        <header className='shop-page__header'>
          <h1 className='shop-page__title'>Gold Coin Packages</h1>
          <MotionEl.button className='shop-page__info-btn' aria-label='Free Add-Ons Info'>
            <span>Free Add-Ons</span>
            <Info size={16} />
          </MotionEl.button>
        </header>

        <div className='shop-page__grid'>
          {regularOffers.map((offer) => (
            <ShopTile key={offer.code} offer={offer} onBuy={onBuy} />
          ))}
        </div>

        <footer className='shop-page__footer'>
          <p className='shop-page__disclaimer'>
            Gold Coins are for entertainment purposes only. Sweepstakes Coins can be redeemed for prizes.
          </p>
        </footer>
      </div>
    </PlayFamePageShell>
  )
}

export default PlayFameShopPage
