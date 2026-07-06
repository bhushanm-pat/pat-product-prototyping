/**
 * MBStorefront
 *
 * MegaBonanza Gold Coin storefront. Follows the shop design playbook
 * layout contract (§2.1): featured first-purchase offer on top, free
 * daily claim below it, 2x3 package grid (premium anchor top-right,
 * Best Value in the bottom thumb zone §2.3/§5.3), bundles below the
 * grid (§3.3 mixed bundling), then benefits and legal terms. Visual
 * language stays production MegaBonanza: dark utility surfaces, lime/cyan
 * CTAs, coin art, and yellow/orange shop bands.
 */

import type { BrandShopStorefrontSlotProps } from '@/app/brands/_slotTypes'
import { BundleSection } from '@/app/components/shop-new/BundleSection/BundleSection'
import { getMegaBonanzaBundles } from '@/app/data/shop-new/megabonanzaBundles'
import {
  ShopLegalInfoDialog,
  type ShopLegalTopic,
} from '@/app/components/shop-new/ShopLegalInfoDialog/ShopLegalInfoDialog'
import { Modal } from '@/app/components/ui/Modal/Modal'
import { getLuckyDropDisclosureCopy } from '@/app/stores/offers/useLuckyDropStore'
import type { ShopNewOffer } from '@/app/types/shopNew'
import { Info } from 'lucide-react'
import { useMemo, useState } from 'react'
import { MBDailyRewardEntry } from './MBDailyRewardEntry'
import { MBFeaturedOffer } from './MBFeaturedOffer'
import { MBPackageCard } from './MBPackageCard'
import './MBStorefront.css'

const CHAT_ICON = '/assets/images/megabonanza/shop/chat.svg'
const SLOTS_ICON = '/assets/images/megabonanza/shop/slots-gold.svg'

/**
 * Playbook grid placement (§2.3, §5.3): premium anchor top-right,
 * Best Value bottom-left thumb zone, Most Popular mid-grid. Each column
 * stays monotonic for fast price scanning.
 */
const GRID_ORDER: Array<ShopNewOffer['tier']> = ['small', 'premium', 'mid', 'large', 'standard', 'micro']

function orderForGrid(packages: ShopNewOffer[]): ShopNewOffer[] {
  return [...packages].sort((a, b) => GRID_ORDER.indexOf(a.tier) - GRID_ORDER.indexOf(b.tier))
}

/**
 * Renders the MegaBonanza storefront surface.
 *
 * @param props - Storefront slot props provided by ShopNewPage
 * @returns JSX for the MegaBonanza conversion-grid store
 */
export function MBStorefront({ config, onBuy, onSpecialOfferBuy }: BrandShopStorefrontSlotProps) {
  const cards = useMemo(() => orderForGrid(config.gridPackages), [config.gridPackages])
  const bundles = useMemo(() => getMegaBonanzaBundles(config.bundles), [config.bundles])
  const featured = config.specialOffers[0]
  const [isFreeScInfoOpen, setIsFreeScInfoOpen] = useState(false)
  const [legalTopic, setLegalTopic] = useState<ShopLegalTopic | null>(null)

  return (
    <div className='mbsf' data-testid='mb-storefront'>
      {/* ─── Masthead — trading-post voice, production action copy ─── */}
      <header className='mbsf__masthead'>
        <span className='mbsf__masthead-eyebrow'>MegaBonanza Trading Post</span>
        <h1 className='mbsf__title'>
          Buy a <span className='mbsf__title-highlight'>Gold Coin</span> Package
        </h1>
      </header>

      {/* ─── Featured first-purchase / daily deal (§2.1 item 1) ─── */}
      {featured && <MBFeaturedOffer config={featured} onBuy={onSpecialOfferBuy} />}

      {/* ─── Free daily reward below the featured banner (§2.1 item 2) ───
          MegaBonanza opens the full daily-login view instead of granting inline. */}
      <MBDailyRewardEntry />

      {/* ─── Packages header (production) ─── */}
      <div className='mbsf__packages-header'>
        <h2 className='mbsf__packages-title'>Gold Coin Packages</h2>
        <button
          type='button'
          className='mbsf__packages-info'
          aria-haspopup='dialog'
          aria-expanded={isFreeScInfoOpen}
          data-testid='mbsf-free-sc-info-open'
          onClick={() => {
            setIsFreeScInfoOpen(true)
          }}
        >
          <span>What are Free SC?</span>
          <Info size={16} aria-hidden='true' />
        </button>
      </div>

      {/* ─── 2x3 package grid (§2.1 item 3) ─── */}
      <div className='mbsf__grid'>
        {cards.map((offer, index) => (
          <MBPackageCard key={offer.id} offer={offer} index={index} onBuy={onBuy} />
        ))}
      </div>

      {/* ─── Bundles below the grid (§2.1 item 4, §3.3 mixed bundling) ─── */}
      <BundleSection bundles={bundles} onBuy={onBuy} />

      {/* ─── Benefits bar (production) ─── */}
      <div className='mbsf__benefits'>
        <span className='mbsf__benefits-label'>All Our Packages Come With:</span>
        <div className='mbsf__benefits-items'>
          <span className='mbsf__benefit'>
            <img src={CHAT_ICON} alt='' aria-hidden='true' />
            Live Chat Access
          </span>
          <span className='mbsf__benefit'>
            <img src={SLOTS_ICON} alt='' aria-hidden='true' />
            Exclusive GC Games
          </span>
        </div>
      </div>

      {/* ─── Legal terms (production copy) ─── */}
      <footer className='mbsf__terms'>
        <p className='mbsf__terms-text' data-testid='lucky-drop-disclosure'>
          {getLuckyDropDisclosureCopy()}
        </p>
        <p className='mbsf__terms-text'>
          At <span className='mbsf__terms-brand'>MegaBonanza</span> it is ALWAYS FREE to enter our Sweepstakes games. No
          Purchase Necessary. Void where prohibited by law. Free Sweepstake Coins are always free and can also be
          obtained by mail-in request. Find out more in our{' '}
          <button
            type='button'
            className='mbsf__terms-link'
            data-testid='shop-legal-sweepstake-rules'
            onClick={() => {
              setLegalTopic('sweepstake-rules')
            }}
          >
            Sweepstakes Rules
          </button>
          .{' '}
          <button
            type='button'
            className='mbsf__terms-link'
            data-testid='shop-legal-terms'
            onClick={() => {
              setLegalTopic('terms')
            }}
          >
            Terms of Service
          </button>{' '}
          apply.
        </p>
      </footer>

      <Modal
        isOpen={isFreeScInfoOpen}
        onClose={() => {
          setIsFreeScInfoOpen(false)
        }}
        size='sm'
        showCloseButton
        closeOnBackdropClick
        closeOnEscape
        backdropClassName='mbsf-free-sc-modal__backdrop'
        closeButtonClassName='mbsf-free-sc-modal__x'
      >
        <Modal.Content className='mbsf-free-sc-modal'>
          <Modal.Header className='mbsf-free-sc-modal__header'>
            <span className='mbsf-free-sc-modal__eyebrow'>Sweepstakes bonus</span>
            <h2 className='mbsf-free-sc-modal__title'>What are Free SC?</h2>
          </Modal.Header>
          <div className='mbsf-free-sc-modal__body'>
            <p>
              Free SC are promotional Sweepstake Coins included free with eligible Gold Coin packages. They are not
              purchased.
            </p>
            <p>
              Use Free SC in SC-mode sweepstakes games. Eligible winnings can be redeemed for prizes where available.
            </p>
            <p>
              No purchase is required. Free SC can also be requested by mail, and Gold Coins are entertainment only.
            </p>
          </div>
          <Modal.Footer className='mbsf-free-sc-modal__footer'>
            <button
              type='button'
              className='mbsf-free-sc-modal__close'
              data-testid='mbsf-free-sc-info-close'
              onClick={() => {
                setIsFreeScInfoOpen(false)
              }}
            >
              Got it
            </button>
          </Modal.Footer>
        </Modal.Content>
      </Modal>

      <ShopLegalInfoDialog
        topic={legalTopic}
        brandLabel='MegaBonanza'
        onClose={() => {
          setLegalTopic(null)
        }}
      />
    </div>
  )
}

export default MBStorefront
