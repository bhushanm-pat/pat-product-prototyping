import { type Variants } from 'motion/react'
import { useCallback } from 'react'
import type { Reward } from '@/app/types/chainoffer'
import { ChainOfferMapButton } from './ChainOfferMapButton'
import { ChainOfferMapRewards } from './ChainOfferMapRewards'

export interface ChainOfferMapItemProps {
  id: string
  name: string
  position: number
  status: 'LOCKED' | 'UNLOCKED' | 'CLAIMED'
  type: 'FREE' | 'PURCHASE'
  rewards: Reward[]
  price?: number
  backgroundImage?: string
  onButtonClick?: (id: string) => void
  className?: string
  animationVariants?: Variants
  /** Whether the item can be interacted with (false when offer is completed) */
  canInteract?: boolean
  /** Whether this is the last item in the chain (no arrow after last item) */
  isLast?: boolean
}

/**
 * Native PlayFame styling reference (OfferChainListItem/styles.ts):
 * - root: width: screenWidth - OFFER_CHAIN_PADDING*2, aspectRatio 1350/474 (≈2.85:1), marginHorizontal: OFFER_CHAIN_PADDING (12px)
 * - overlay (claimed): backgroundColor: 'black', opacity: 0.5
 * - body: flex: 1, flexDirection: 'row', columnGap: 12, alignItems: 'center', justifyContent: 'center'
 * - bodyItemText: fontSize: 11, marginTop: 4
 */
const styles = {
  // Native: root width = screenWidth - OFFER_CHAIN_PADDING*2 (handled by container padding)
  wrapper: 'w-full aspect-[450/158] rounded-lg overflow-visible shadow-md flex-shrink-0 relative',
  item: 'bg-cover bg-center bg-no-repeat w-full h-full rounded-lg relative',
  // Native: body columnGap: 12
  offers: 'flex items-center justify-center gap-[var(--offer-chain-body-gap)] min-h-[61%]',
  buttonContainer: 'flex justify-center items-center min-h-[39%]',
  divider: 'absolute flex items-center justify-center flex-shrink-0 m-0 w-full -bottom-6 z-10',
  dividerLabel:
    'rounded-full border border-[var(--color-base-30)] bg-[var(--color-base-0)]/80 px-3 py-1 text-[0.66rem] font-black text-[var(--color-base-80)] shadow-sm',
  // Native: absolute fill, backgroundColor: black, opacity: 0.5
  claimedOverlay: 'absolute inset-0 bg-black/50 z-10 rounded-lg pointer-events-none',
}

/**
 * Renders the Chain Offer Map Item mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ChainOfferMapItem = ({
  id,
  status,
  type,
  rewards,
  price,
  backgroundImage,
  onButtonClick,
  className = '',
  canInteract = true,
  isLast = false,
}: ChainOfferMapItemProps) => {
  // Item is disabled if: LOCKED, CLAIMED, or canInteract is false (offer completed)
  const isDisabled = status === 'LOCKED' || status === 'CLAIMED' || !canInteract

  const handleButtonClick = useCallback(() => {
    if (onButtonClick && status === 'UNLOCKED' && canInteract) {
      onButtonClick(id)
    }
  }, [onButtonClick, status, canInteract, id])

  const getItemClass = () => {
    const classes = [styles.item, className]
    return classes.filter(Boolean).join(' ')
  }

  const itemRefCallback = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return
      node.style.backgroundImage = backgroundImage ? `url(${backgroundImage})` : ''
    },
    [backgroundImage],
  )

  // Only show the arrow divider between items, not after the last item
  const showDivider = !isLast

  return (
    <div className={styles.wrapper}>
      <div data-testid='chain-offer-map-item' ref={itemRefCallback} className={getItemClass()}>
        {/* Native: overlay with black bg, opacity 0.5 when claimed or disabled */}
        {isDisabled && (
          <div data-testid='chain-offer-claimed-overlay' className={styles.claimedOverlay} aria-hidden='true' />
        )}
        <div className={styles.offers}>
          <ChainOfferMapRewards rewards={rewards} />
        </div>
        <div className={styles.buttonContainer}>
          <ChainOfferMapButton
            data-testid='chain-offer-map-item-button-click'
            status={status}
            type={type}
            price={price}
            onClick={handleButtonClick}
            disabled={isDisabled}
          />
        </div>
      </div>
      {showDivider && (
        <div data-testid='chain-offer-arrow-divider' className={styles.divider} aria-hidden='true'>
          <span className={styles.dividerLabel}>Next</span>
        </div>
      )}
    </div>
  )
}
