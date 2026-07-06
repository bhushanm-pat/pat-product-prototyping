/**
 * SharedStorefront
 *
 * Default storefront composition for brands without a bespoke shop surface
 * (PlayFame, Spindoo, Ace). Preserves the established shop-new baseline:
 * Daily Reward -> Featured Offer -> Benefits -> Package Grid -> Footer.
 * MegaBonanza and Jackpota register their own storefront slots instead.
 */

import type { BrandShopStorefrontSlotProps } from '@/app/brands/_slotTypes'
import { useBrand, useBrandId } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { useState } from 'react'

import { DailyReward } from '@/app/components/shop-new/DailyReward/DailyReward'
import { BundleSection } from '@/app/components/shop-new/BundleSection/BundleSection'
import { PackageGrid } from '@/app/components/shop-new/PackageGrid/PackageGrid'
import { SelectedOfferBar } from '@/app/components/shop-new/SelectedOfferBar/SelectedOfferBar'
import { ShopBenefits } from '@/app/components/shop-new/ShopBenefits/ShopBenefits'
import { SpecialOffersSection } from '@/app/components/shop-new/SpecialOffersSection/SpecialOffersSection'
import {
  ShopLegalInfoDialog,
  type ShopLegalTopic,
} from '@/app/components/shop-new/ShopLegalInfoDialog/ShopLegalInfoDialog'
import { getLuckyDropDisclosureCopy, LUCKY_DROP_BRANDS } from '@/app/stores/offers/useLuckyDropStore'

/**
 * Renders the shared default Gold Coin storefront.
 *
 * @param props - Storefront slot props provided by ShopNewPage
 * @returns JSX for the default shop-new storefront composition
 */
export function SharedStorefront({
  config,
  selectedOffer,
  onBuy,
  onSelect,
  onClearSelection,
  onSpecialOfferBuy,
}: BrandShopStorefrontSlotProps) {
  const brandId = useBrandId()
  const brand = useBrand()
  const [legalTopic, setLegalTopic] = useState<ShopLegalTopic | null>(null)

  return (
    <>
      {/* Free daily reward - reciprocity hook */}
      <DailyReward />

      {/* Featured deals */}
      <SpecialOffersSection offers={config.specialOffers} onBuy={onSpecialOfferBuy} />

      {/* Benefits bar */}
      <ShopBenefits />

      {/* Standard coin packages */}
      <PackageGrid
        packages={config.gridPackages}
        onBuy={onBuy}
        onSelect={onSelect}
        brandId={brandId}
        selectedOfferId={selectedOffer?.id}
      />

      <BundleSection bundles={config.bundles} onBuy={onBuy} />

      <SelectedOfferBar offer={selectedOffer} onBuy={onBuy} onClear={onClearSelection} />

      <footer className='shop-new-page__footer'>
        {LUCKY_DROP_BRANDS.has(brandId) && (
          <p className='shop-new-page__disclaimer' data-testid='lucky-drop-disclosure'>
            {getLuckyDropDisclosureCopy()}
          </p>
        )}
        <p className='shop-new-page__disclaimer'>
          Gold Coins are purchased for entertainment purposes only and have no cash value. Free Sweepstake Coins are
          included free with eligible Gold Coin purchases and can be redeemed for real prizes. No Purchase Necessary to
          obtain Free Sweepstake Coins. See Sweepstake Rules for alternative method of entry.
        </p>
        <div className='shop-new-page__links'>
          <Button
            variant='link'
            className='shop-new-page__link'
            data-testid='shop-legal-terms'
            onClick={() => {
              setLegalTopic('terms')
            }}
          >
            Terms of Service
          </Button>
          <Button
            variant='link'
            className='shop-new-page__link'
            data-testid='shop-legal-sweepstake-rules'
            onClick={() => {
              setLegalTopic('sweepstake-rules')
            }}
          >
            Sweepstake Rules
          </Button>
          <Button
            variant='link'
            className='shop-new-page__link'
            data-testid='shop-legal-responsible-play'
            onClick={() => {
              setLegalTopic('responsible-play')
            }}
          >
            Responsible Play
          </Button>
          <Button
            variant='link'
            className='shop-new-page__link'
            data-testid='shop-legal-no-purchase'
            onClick={() => {
              setLegalTopic('no-purchase')
            }}
          >
            No Purchase Necessary
          </Button>
        </div>
      </footer>

      <ShopLegalInfoDialog
        topic={legalTopic}
        brandLabel={brand.label}
        onClose={() => {
          setLegalTopic(null)
        }}
      />
    </>
  )
}

export default SharedStorefront
