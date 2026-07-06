import { Button } from '@/app/components/ui'

export interface ChainOfferMapButtonProps {
  status: 'LOCKED' | 'UNLOCKED' | 'CLAIMED'
  type: 'FREE' | 'PURCHASE'
  price?: number
  disabled?: boolean
  onClick?: () => void
  className?: string
  'data-testid'?: string
}

/**
 * Renders the Chain Offer Map Button mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ChainOfferMapButton = ({
  status,
  type,
  price,
  disabled,
  onClick,
  className = '',
  'data-testid': testId = 'chain-offer-map-buy',
}: ChainOfferMapButtonProps) => {
  const isLocked = status === 'LOCKED'
  const isClaimed = status === 'CLAIMED'
  const isDisabled = disabled || isLocked || isClaimed

  const getButtonText = () => {
    if (isClaimed) return 'CLAIMED'
    if (type === 'PURCHASE' && price != null && price > 0) return `$${price.toFixed(2)}`
    return 'Free'
  }

  const getAriaLabel = () => {
    if (isLocked) return 'Locked offer. Complete previous offers to unlock.'
    if (isClaimed) return 'Offer already claimed'
    if (type === 'PURCHASE' && price != null && price > 0) return `Purchase offer for $${price.toFixed(2)}`
    return 'Claim free offer'
  }

  // Use different styling for claimed state
  const claimedClasses = isClaimed ? '!bg-[var(--color-base-20)] !border-transparent !shadow-none cursor-default' : ''

  const lockBadge = isLocked ? (
    <span
      data-testid='chain-offer-map-lock-badge'
      className='absolute -top-2 -left-2 z-10 flex h-5 min-w-[2.5rem] items-center justify-center rounded-full border border-[var(--color-cyan-400)] bg-[var(--color-cyan-500)] px-1 text-[0.66rem] font-black text-[var(--color-base-0)]'
      aria-hidden='true'
    >
      Locked
    </span>
  ) : null

  return (
    /* Native: buttonAndIcon width: 50%, overflow: visible */
    <div className='relative inline-flex self-center flex-shrink-0 w-1/2'>
      {lockBadge}
      {/* Native button: maxHeight: 42px, marginBottom: -1.5 */}
      <Button
        data-testid={testId}
        variant='action'
        size='sm'
        disabled={isDisabled}
        onClick={onClick}
        aria-label={getAriaLabel()}
        className={`w-full h-[42px] min-w-[60px] text-[13px] -mb-[1.5px] ${isLocked ? 'opacity-70' : ''} ${claimedClasses} ${className}`}
      >
        {getButtonText()}
      </Button>
    </div>
  )
}
