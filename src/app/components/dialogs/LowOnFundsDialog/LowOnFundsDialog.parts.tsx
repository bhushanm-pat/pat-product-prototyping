import { Button } from '@/app/components/ui/Button'
import type { LowFundsOffer } from '@/app/data/getLowFundsOffers'
import { getBadgeImageUrl } from '@/app/data/getShopOffers'
import { Gem, MessageCircle } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import type { LowFundsDialogCopy } from './LowOnFundsDialog.model'
import { getLowFundsContinueSubheader, getLowFundsOfferHeaderText } from './LowOnFundsDialog.model'

/** SC currency icon URL */
const SC_CURRENCY_URL = '/assets/images/rewards/sweeps-coins.webp'

interface OfferTileProps {
  offer: LowFundsOffer
  onBuy: (offer: LowFundsOffer) => void
  isProcessing: boolean
  brandId: string
}

function OfferTile({ offer, onBuy, isProcessing, brandId }: OfferTileProps) {
  const { formattedGoldCoins, formattedPrice, formattedOldPrice, sweepstakeMoney, headerText, isVip, goldMoney } = offer
  const displayHeaderText = getLowFundsOfferHeaderText(brandId, headerText)

  // Determine badge type based on tags/amount
  // Maps: VIP -> ruby, special_offer -> medal, otherwise -> coins
  const badgeType = isVip ? 'ruby' : offer.tags.includes('special_offer') ? 'medal' : 'coins'
  const badgeImageUrl = getBadgeImageUrl(badgeType, goldMoney)

  return (
    <article className='low-funds-offer'>
      {/* Badge image - positioned at top-left, overlapping card */}
      <img src={badgeImageUrl} alt='' className='low-funds-offer__badge' aria-hidden='true' data-testid='offer-badge' />

      {/* Main card container */}
      <div className={`low-funds-offer__card ${isVip ? 'low-funds-offer__card--vip' : ''}`}>
        {/* Header with gradient and title - matches native OfferTag */}
        <div className={`low-funds-offer__header ${isVip ? 'low-funds-offer__header--vip' : ''}`}>
          <span className='low-funds-offer__title'>{displayHeaderText}</span>
        </div>

        {/* Body section - amount and button */}
        <div className='low-funds-offer__body'>
          <div className='low-funds-offer__amount-section'>
            <span className={`low-funds-offer__amount ${isVip ? 'low-funds-offer__amount--vip' : ''}`}>
              {formattedGoldCoins}
            </span>
            <span className={`low-funds-offer__label ${isVip ? 'low-funds-offer__label--vip' : ''}`}>GOLD COINS</span>
          </div>

          {/* Buy button - positioned inside body, matches native ButtonFill */}
          <m.button
            data-testid='low-on-funds-dialog-buy'
            className='low-funds-offer__button'
            onClick={() => {
              onBuy(offer)
            }}
            disabled={isProcessing}
          >
            {formattedOldPrice && <span className='low-funds-offer__old-price'>{formattedOldPrice}</span>}
            <span className='low-funds-offer__price'>{formattedPrice}</span>
          </m.button>
        </div>

        {/* Benefits bar - matches native BenefitsCarousel */}
        <div className='low-funds-offer__benefits'>
          <div className='low-funds-offer__benefits-track'>
            {/* SC Benefit */}
            {sweepstakeMoney > 0 && (
              <div className='low-funds-offer__benefit'>
                <img src={SC_CURRENCY_URL} alt='' className='low-funds-offer__benefit-icon' aria-hidden='true' />
                <span className='low-funds-offer__benefit-text'>Free SC {sweepstakeMoney}</span>
              </div>
            )}
            {/* Live Chat Access */}
            <div className='low-funds-offer__benefit'>
              <span className='low-funds-offer__benefit-icon low-funds-offer__benefit-icon--chat'>
                <MessageCircle size={16} aria-hidden='true' />
              </span>
              <span className='low-funds-offer__benefit-text'>Access Live Chat</span>
            </div>
            {/* Exclusive Games */}
            <div className='low-funds-offer__benefit'>
              <span className='low-funds-offer__benefit-icon low-funds-offer__benefit-icon--diamond'>
                <Gem size={16} aria-hidden='true' />
              </span>
              <span className='low-funds-offer__benefit-text'>Exclusive GC Games</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

function CarouselDots({ count, activeIndex }: { count: number; activeIndex: number }) {
  if (count <= 1) return null

  return (
    <div className='low-funds-dots'>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={`dot-${String(index)}`}
          data-testid='carousel-dot'
          className={`low-funds-dots__dot ${index === activeIndex ? 'low-funds-dots__dot--active' : ''}`}
        />
      ))}
    </div>
  )
}

interface LowOnFundsContinueStateProps {
  onKeepPlaying: () => void
  purchasedOffer: LowFundsOffer
}

/**
 * Renders the post-purchase keep-playing confirmation state.
 *
 * @param props - Purchased offer and close handler for the confirmation action.
 * @returns The low-funds dialog confirmation content.
 */
export function LowOnFundsContinueState({ onKeepPlaying, purchasedOffer }: LowOnFundsContinueStateProps) {
  return (
    <>
      <div className='low-funds-modal__continue' data-testid='low-on-funds-dialog-continue-state'>
        <p className='low-funds-modal__continue-label'>Coins added</p>
        <h2 className='low-funds-modal__header'>Keep playing</h2>
        <p className='low-funds-modal__subheader'>{getLowFundsContinueSubheader(purchasedOffer)}</p>
      </div>

      <div className='low-funds-modal__buttons'>
        <Button
          data-testid='low-on-funds-dialog-keep-playing'
          variant='cta'
          size='lg'
          fullWidth
          onClick={onKeepPlaying}
          className='low-funds-modal__button'
        >
          KEEP PLAYING
        </Button>
      </div>
    </>
  )
}

interface LowOnFundsDefaultContentProps {
  activeIndex: number
  brandId: string
  dialogCopy: LowFundsDialogCopy
  isProcessing: boolean
  offers: LowFundsOffer[]
  onBuy: (offer: LowFundsOffer) => void
  onPrimaryAction: () => void
  onSecondaryAction: () => void
}

/**
 * Renders the default low-funds purchase content and carousel.
 *
 * @param props - Dialog copy, carousel state, offers, and action handlers.
 * @returns The default presentational content for the low-funds dialog.
 */
export function LowOnFundsDefaultContent({
  activeIndex,
  brandId,
  dialogCopy,
  isProcessing,
  offers,
  onBuy,
  onPrimaryAction,
  onSecondaryAction,
}: LowOnFundsDefaultContentProps) {
  const activeOffer = activeIndex < offers.length ? offers[activeIndex] : undefined

  return (
    <>
      {/* Header - matches native textHeader style */}
      <h2 className='low-funds-modal__header'>{dialogCopy.headerText}</h2>

      {/* Subheader - matches native textSubHeader style */}
      <p className='low-funds-modal__subheader'>
        {dialogCopy.isGoldCoin ? (
          <>
            Play <span className='low-funds-modal__subheader-highlight'>unlimited Gold Games</span> or{' '}
            <span className='low-funds-modal__subheader-highlight'>buy coins</span>.
          </>
        ) : (
          dialogCopy.subHeaderText
        )}
      </p>

      {/* Offers Carousel - matches native SpecialOffersRow */}
      <div className='low-funds-carousel'>
        <AnimatePresence mode='wait'>
          {activeOffer && (
            <m.div
              key={activeOffer.code}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className='low-funds-carousel__slide'
            >
              <OfferTile offer={activeOffer} onBuy={onBuy} isProcessing={isProcessing} brandId={brandId} />
            </m.div>
          )}
        </AnimatePresence>

        <CarouselDots count={offers.length} activeIndex={activeIndex} />
      </div>

      {/* Action Buttons - matches native Content buttons */}
      <LowOnFundsActionButtons
        primaryActionText={dialogCopy.primaryActionText}
        secondaryActionText={dialogCopy.secondaryActionText}
        onPrimaryAction={onPrimaryAction}
        onSecondaryAction={onSecondaryAction}
      />
    </>
  )
}

interface LowOnFundsActionButtonsProps {
  onPrimaryAction: () => void
  onSecondaryAction: () => void
  primaryActionText: string
  secondaryActionText: string
}

function LowOnFundsActionButtons({
  onPrimaryAction,
  onSecondaryAction,
  primaryActionText,
  secondaryActionText,
}: LowOnFundsActionButtonsProps) {
  return (
    <div className='low-funds-modal__buttons'>
      {/* Outline button - matches native OutlineButton */}
      <Button
        data-testid='low-on-funds-dialog-secondary-action'
        variant='outline'
        size='lg'
        fullWidth
        onClick={onSecondaryAction}
        className='low-funds-modal__button'
      >
        {secondaryActionText}
      </Button>

      {/* Primary button - matches native ButtonFill with GRADIENT_RED_BUTTON */}
      <Button
        data-testid='low-on-funds-dialog-primary-action'
        variant='action'
        size='lg'
        fullWidth
        onClick={onPrimaryAction}
        className='low-funds-modal__button'
      >
        {primaryActionText}
      </Button>
    </div>
  )
}

interface LowOnFundsFooterProps {
  onSweepstakesClick: () => void
  onTermsClick: () => void
}

/**
 * Renders the legal footer for the low-funds dialog.
 *
 * @param props - Legal link click handlers.
 * @returns The low-funds dialog legal footer.
 */
export function LowOnFundsFooter({ onSweepstakesClick, onTermsClick }: LowOnFundsFooterProps) {
  return (
    <footer className='low-funds-modal__footer'>
      <p className='low-funds-modal__legal'>
        Must be 18+ to play. No purchase necessary to play.{' '}
        <m.button
          data-testid='low-on-funds-dialog-terms-click'
          type='button'
          className='low-funds-modal__link'
          onClick={onTermsClick}
        >
          Terms of Use
        </m.button>{' '}
        and{' '}
        <m.button
          data-testid='low-on-funds-dialog-sweepstakes-click'
          type='button'
          className='low-funds-modal__link'
          onClick={onSweepstakesClick}
        >
          Sweepstakes Rules
        </m.button>{' '}
        apply.
      </p>
    </footer>
  )
}
