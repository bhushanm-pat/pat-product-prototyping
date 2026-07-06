/**
 * ShopNewPage
 *
 * Rebuilt shop page at /shop and /gold-coins. Delegates the purchase flow to
 * usePurchaseFlow (checkout -> success -> wheel -> cards -> top-up/play-now)
 * and renders shop configuration through the brand 'shop-storefront' slot:
 * MegaBonanza renders a production-density row store, Jackpota a prize-vault
 * tile theater, and remaining brands the shared baseline storefront.
 */

import { WalletWidget } from '@/app/components/layout/WalletWidget'
import { CheckoutDialog } from '@/app/components/dialogs/CheckoutDialog/CheckoutDialog'
import { getShopNewConfig } from '@/app/data/shopNewData'
import { isChestRevealSupported } from '@/app/data/shop-new/megabonanzaBundles'
import { useShopNewActions, useShopNewPurchaseHistory } from '@/app/stores/offers/useShopNewStore'
import { useBrandId, useBrandSlot } from '@/app/brands'
import { useEffect, useMemo } from 'react'

import { BonusWheel } from '@/app/components/shop-new/BonusWheel/BonusWheel'
import { MBChestReveal } from '@/app/components/shop-new/MBChestReveal/MBChestReveal'
import { CardPackReveal } from '@/app/components/shop-new/CardPackReveal/CardPackReveal'
import { PurchaseSuccess } from '@/app/components/shop-new/PurchaseSuccess/PurchaseSuccess'
import { PostPurchaseUpsell } from '@/app/components/shop-new/PostPurchaseUpsell/PostPurchaseUpsell'
import { usePurchaseFlow } from '@/app/pages/ShopNewPage/usePurchaseFlow'

import './ShopNewPage.css'

/**
 * Renders the Shop New Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function ShopNewPage() {
  const PageShellSlot = useBrandSlot('page-shell')
  const StorefrontSlot = useBrandSlot('shop-storefront')
  const brandId = useBrandId()
  const { purchaseCount } = useShopNewPurchaseHistory()
  const { checkDailyReset } = useShopNewActions()

  const {
    flowStage,
    activeOffer,
    checkoutOffer,
    showUpsell,
    lastPurchasedOffer,
    selectedOffer,
    luckyDrop,
    handleBuy,
    handleSpecialOfferBuy,
    handleSelectOffer,
    handleClearSelection,
    handleCheckoutClose,
    handlePurchaseComplete,
    handleSuccessComplete,
    handleWheelComplete,
    handleWheelClose,
    handleCardsClose,
    handleUpsellAccept,
    handleUpsellDismiss,
    playNowLabelAfter,
    createPostPurchaseTopUpOffer,
  } = usePurchaseFlow()

  // Check daily reset on mount
  useEffect(() => {
    checkDailyReset()
  }, [checkDailyReset])

  // Shop config based on purchase history
  const shopConfig = useMemo(() => getShopNewConfig(purchaseCount), [purchaseCount])

  const shopNewContent = (
    <div
      className={[
        'shop-new-page',
        selectedOffer && 'shop-new-page--has-selected',
        showUpsell && 'shop-new-page--has-upsell',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {StorefrontSlot && (
        <StorefrontSlot
          config={shopConfig}
          selectedOffer={selectedOffer}
          onBuy={handleBuy}
          onSelect={handleSelectOffer}
          onClearSelection={handleClearSelection}
          onSpecialOfferBuy={handleSpecialOfferBuy}
        />
      )}
    </div>
  )

  if (!PageShellSlot) return null

  return (
    <>
      <PageShellSlot title='Get Coins' showBack rightElement={<WalletWidget />} activeNav='shop'>
        {shopNewContent}
      </PageShellSlot>

      {/* Checkout Dialog */}
      <CheckoutDialog
        isOpen={flowStage === 'checkout'}
        offer={checkoutOffer}
        onClose={handleCheckoutClose}
        onSuccess={handlePurchaseComplete}
      />

      {/* Post-purchase: Success overlay */}
      {flowStage === 'success' && activeOffer && (
        <div className='shop-new-page__overlay'>
          <PurchaseSuccess
            gcAmount={activeOffer.goldCoins}
            scAmount={activeOffer.sweepstakeCoins}
            freeSpinsAmount={activeOffer.freeSpins}
            luckyDrop={luckyDrop}
            continueLabel={playNowLabelAfter('success')}
            onComplete={handleSuccessComplete}
          />
        </div>
      )}

      {/* Post-purchase: bundle random reward — MegaBonanza opens a Frontier
          Chest (prototype gate from its data module); other brands spin the
          shared bonus wheel. Same reward model either way. */}
      {flowStage === 'wheel' &&
        activeOffer?.wheelRewards &&
        (isChestRevealSupported(brandId) ? (
          <div className='shop-new-page__overlay'>
            <MBChestReveal
              rewards={activeOffer.wheelRewards}
              onComplete={handleWheelComplete}
              onClose={handleWheelClose}
              closeLabel={playNowLabelAfter('wheel')}
            />
          </div>
        ) : (
          <div className='shop-new-page__overlay'>
            <BonusWheel
              rewards={activeOffer.wheelRewards}
              onComplete={handleWheelComplete}
              onClose={handleWheelClose}
              closeLabel={playNowLabelAfter('wheel')}
            />
          </div>
        ))}

      {/* Post-purchase: bundle card pack reveal */}
      {flowStage === 'cards' && activeOffer && activeOffer.cardPacks.length > 0 && (
        <div className='shop-new-page__overlay'>
          <CardPackReveal
            packs={activeOffer.cardPacks}
            onClose={handleCardsClose}
            closeLabel={playNowLabelAfter('cards')}
          />
        </div>
      )}

      {/* Post-purchase: Upsell */}
      {showUpsell && (
        <PostPurchaseUpsell
          gcAmount={lastPurchasedOffer ? createPostPurchaseTopUpOffer(lastPurchasedOffer).goldCoins : 5_000}
          bonusPrice={2.99}
          currency={lastPurchasedOffer?.currency ?? 'USD'}
          onAccept={handleUpsellAccept}
          onDismiss={handleUpsellDismiss}
        />
      )}
    </>
  )
}
