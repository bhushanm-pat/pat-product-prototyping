/**
 * JackpotaStorefront
 *
 * Jackpota Gold Coin storefront: black/gold prize-vault theater.
 * Composition: top offer carousel -> 2-column tile grid with playbook anchor placement (anchor top-right,
 * Best Value in the bottom thumb zone) -> trust strip -> legal footer.
 * Tiles select into a sticky compare bar; price pills buy directly.
 */

import type { BrandShopStorefrontSlotProps } from '@/app/brands/_slotTypes'
import { BundleSection } from '@/app/components/shop-new/BundleSection/BundleSection'
import { JPDailyRewardEntry } from '@/app/components/shop-new/jackpota-storefront/JPDailyRewardEntry'
import { JPPackageTile } from '@/app/components/shop-new/jackpota-storefront/JPPackageTile'
import { JPShopBannerCarousel } from '@/app/components/shop-new/jackpota-storefront/JPShopBannerCarousel'
import { SelectedOfferBar } from '@/app/components/shop-new/SelectedOfferBar/SelectedOfferBar'
import {
  ShopLegalInfoDialog,
  type ShopLegalTopic,
} from '@/app/components/shop-new/ShopLegalInfoDialog/ShopLegalInfoDialog'
import { getJackpotaBundles } from '@/app/data/shop-new/jackpotaBundles'
import { getLuckyDropDisclosureCopy } from '@/app/stores/offers/useLuckyDropStore'
import type { ShopNewOffer } from '@/app/types/shopNew'
import { CreditCard, Headset, Lock, ShieldCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import './JackpotaStorefront.css'

/**
 * Playbook grid placement (shop-design §2.3, §5.3): premium anchor
 * top-right, Best Value bottom-left thumb zone, Most Popular mid-grid.
 */
const TILE_ORDER: Array<ShopNewOffer['tier']> = ['small', 'premium', 'mid', 'large', 'standard', 'micro']

const PACKAGE_OLD_PRICE_BY_ID: Record<string, number> = {
  'pkg-premium': 119.99,
  'pkg-mid': 12.99,
  'pkg-standard': 24.99,
}

function orderForGrid(packages: ShopNewOffer[]): ShopNewOffer[] {
  return [...packages].sort((a, b) => TILE_ORDER.indexOf(a.tier) - TILE_ORDER.indexOf(b.tier))
}

function withPackageDiscountAnchors(packages: ShopNewOffer[]): ShopNewOffer[] {
  return packages.map((offer) => {
    const oldPrice = PACKAGE_OLD_PRICE_BY_ID[offer.id]
    return oldPrice === undefined ? offer : { ...offer, oldPrice }
  })
}

/**
 * Renders the Jackpota storefront surface.
 *
 * @param props - Storefront slot props provided by ShopNewPage
 * @returns JSX for the Jackpota prize-vault tile store
 */
export function JackpotaStorefront({
  config,
  selectedOffer,
  onBuy,
  onSelect,
  onClearSelection,
  onSpecialOfferBuy,
}: BrandShopStorefrontSlotProps) {
  const tiles = useMemo(() => orderForGrid(withPackageDiscountAnchors(config.gridPackages)), [config.gridPackages])
  const bundles = useMemo(() => getJackpotaBundles(config.bundles), [config.bundles])
  const featured = config.specialOffers[0]
  const [legalTopic, setLegalTopic] = useState<ShopLegalTopic | null>(null)

  return (
    <div className={`jpsf ${selectedOffer ? 'jpsf--has-selected' : ''}`} data-testid='jackpota-storefront'>
      {/* ─── Offer carousel: purchase, referral, chain offer ─── */}
      <JPShopBannerCarousel featuredOffer={featured} onBuy={onSpecialOfferBuy} />

      <JPDailyRewardEntry />

      {/* ─── Packages ─── */}
      <div className='jpsf__packages-header'>
        <h2 className='jpsf__packages-title'>Gold Coin Packages</h2>
        <p className='jpsf__packages-note'>
          Buy Gold Coins. Free SC is always free and included as a promotional bonus. No purchase necessary.
        </p>
      </div>

      <div className='jpsf__grid'>
        {tiles.map((offer, index) => (
          <JPPackageTile
            key={offer.id}
            offer={offer}
            index={index}
            isSelected={selectedOffer?.id === offer.id}
            onSelect={onSelect}
            onBuy={onBuy}
          />
        ))}
      </div>

      {/* ─── Bundles below the grid (§2.1 item 4, §3.3 mixed bundling) ─── */}
      <BundleSection bundles={bundles} onBuy={onBuy} />

      {/* ─── Trust strip ─── */}
      <div className='jpsf__trust'>
        <span className='jpsf__trust-item'>
          <Lock size={14} aria-hidden='true' />
          Secure checkout
        </span>
        <span className='jpsf__trust-item'>
          <Headset size={14} aria-hidden='true' />
          Live support
        </span>
        <span className='jpsf__trust-item'>
          <ShieldCheck size={14} aria-hidden='true' />
          Play responsibly
        </span>
        <span className='jpsf__trust-item'>
          <CreditCard size={14} aria-hidden='true' />
          <span className='jpsf__pay-marks' aria-label='Supported payment methods'>
            <span className='jpsf__pay-mark'>Visa</span>
            <span className='jpsf__pay-mark'>Mastercard</span>
            <span className='jpsf__pay-mark'>Apple Pay</span>
            <span className='jpsf__pay-mark'>Google Pay</span>
          </span>
        </span>
      </div>

      <SelectedOfferBar offer={selectedOffer} onBuy={onBuy} onClear={onClearSelection} />

      {/* ─── Legal footer ─── */}
      <footer className='jpsf__terms'>
        <p className='jpsf__terms-text' data-testid='lucky-drop-disclosure'>
          {getLuckyDropDisclosureCopy()}
        </p>
        <p className='jpsf__terms-text'>
          Gold Coins are for entertainment only and have no cash value. Free Sweepstake Coins are always free and can be
          redeemed for real prizes. Free Sweepstake Coins are also available by mail-in request.
        </p>
        <div className='jpsf__terms-links' aria-label='Shop legal links'>
          <span>See</span>
          <button
            type='button'
            className='jpsf__terms-link'
            data-testid='shop-legal-sweepstake-rules'
            onClick={() => {
              setLegalTopic('sweepstake-rules')
            }}
          >
            Sweepstake Rules
          </button>
          <span>and</span>
          <button
            type='button'
            className='jpsf__terms-link'
            data-testid='shop-legal-terms'
            onClick={() => {
              setLegalTopic('terms')
            }}
          >
            Terms of Service
          </button>
        </div>
      </footer>

      <ShopLegalInfoDialog
        topic={legalTopic}
        brandLabel='Jackpota'
        onClose={() => {
          setLegalTopic(null)
        }}
      />
    </div>
  )
}

export default JackpotaStorefront
