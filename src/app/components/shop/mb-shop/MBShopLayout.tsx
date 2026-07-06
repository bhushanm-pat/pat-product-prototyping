/**
 * MBShopLayout
 *
 * Root layout for the MegaBonanza shop page. Matches the web frontend redesign:
 * Title → ShopBenefits bar → SpecialOffers carousel → "Gold Coin Packages"
 * header + info button → vertical offer list → legal terms.
 *
 * @see frontend/b2-megabonanza-ui/app/[locale]/(pages)/gold-coins/components/Shop/Shop.server.tsx
 */

import { getPermanentOffersByPrice, getSpecialOffers } from '@/app/data/getShopOffers'
import type { ProcessedShopOffer } from '@/app/types/shop'
import { Info } from 'lucide-react'
import { useMemo } from 'react'
import { MBOfferCard } from './MBOfferCard'
import { MBSpecialOffersCarousel } from './MBSpecialOffersCarousel'
import './MBShopLayout.css'

/** Chat icon */
const CHAT_ICON = '/assets/images/megabonanza/shop/chat.svg'
/** Slots icon */
const SLOTS_ICON = '/assets/images/megabonanza/shop/slots-gold.svg'

export interface MBShopLayoutProps {
  onBuy: (offer: ProcessedShopOffer) => void
}

/**
 * Renders the MBShop Layout mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function MBShopLayout({ onBuy }: MBShopLayoutProps) {
  const specialOffers = useMemo(() => getSpecialOffers(), [])
  const regularOffers = useMemo(() => getPermanentOffersByPrice(), [])

  return (
    <div className='mb-shop'>
      {/* ─── Page title ─── */}
      <h1 className='mb-shop__title'>
        Buy a <span className='mb-shop__title-highlight'>Gold Coin</span> Package
      </h1>

      {/* ─── Shop Benefits bar ─── */}
      <div className='mb-shop__benefits'>
        <span className='mb-shop__benefits-label'>All Our Packages Come With:</span>
        <div className='mb-shop__benefits-items'>
          <div className='mb-shop__benefit-item'>
            <img src={CHAT_ICON} alt='' className='mb-shop__benefit-icon' aria-hidden='true' />
            <span className='mb-shop__benefit-text'>Live Chat Access</span>
          </div>
          <div className='mb-shop__benefit-item'>
            <img src={SLOTS_ICON} alt='' className='mb-shop__benefit-icon' aria-hidden='true' />
            <span className='mb-shop__benefit-text'>Exclusive GC Games</span>
          </div>
        </div>
      </div>

      {/* ─── Special Offers section ─── */}
      {specialOffers.length > 0 && (
        <>
          <div className='mb-shop__special-header'>
            <h2 className='mb-shop__special-title'>Special Offers</h2>
            <button type='button' className='mb-shop__special-daily-tag'>
              Daily Reward &rarr;
            </button>
          </div>

          <MBSpecialOffersCarousel offers={specialOffers} onBuy={onBuy} />
        </>
      )}

      {/* ─── Gold Coin Packages header ─── */}
      <div className='mb-shop__offers-header'>
        <h2 className='mb-shop__offers-title'>Gold Coin Packages</h2>
        <button type='button' className='mb-shop__offers-info'>
          <span>What are Free SC?</span>
          <Info size={19} />
        </button>
      </div>

      {/* ─── Offer cards list ─── */}
      <div className='mb-shop__offers-list'>
        {regularOffers.map((offer) => (
          <MBOfferCard key={offer.code} offer={offer} onBuy={onBuy} />
        ))}
      </div>

      {/* ─── Legal terms ─── */}
      <footer className='mb-shop__terms'>
        <p className='mb-shop__terms-text'>
          At{' '}
          <button type='button' className='mb-shop__terms-link'>
            MegaBonanza
          </button>{' '}
          it is ALWAYS FREE to enter our Sweepstakes games. No Purchase Necessary. Void where prohibited by law. Find
          out more in our{' '}
          <button type='button' className='mb-shop__terms-link'>
            Sweepstakes Rules
          </button>
          .{' '}
          <button type='button' className='mb-shop__terms-link'>
            Terms of Service
          </button>{' '}
          apply.
        </p>
      </footer>
    </div>
  )
}
