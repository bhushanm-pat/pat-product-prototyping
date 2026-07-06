import { m, LazyMotion, domAnimation } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import type { AnimationType } from '@/app/animations/revealAnimations'
import { useDialogAnimation } from '@/app/hooks/useDialogAnimation'
import { Modal, Text, Button } from '@/app/components/ui'
import { PopupRevealStagger } from '@/app/components/shared/PopupRevealStagger'
import { ChainOfferMapItem, type ChainOfferMapItemProps } from './ChainOfferMapItem'
import { ChainOfferTimer } from './ChainOfferTimer'

export interface ChainOfferDialogProps {
  isOpen: boolean
  imageSrc: string
  endTime: string | number
  title?: string
  items: Omit<ChainOfferMapItemProps, 'onButtonClick'>[]
  termsUrl?: string
  onClose: () => void
  onItemButtonClick?: (itemId: string) => void
  onCountdownEnd?: () => void
  className?: string
  animationType?: AnimationType
}

function isExpiredEndTime(endTime: string | number): boolean {
  const targetTime = typeof endTime === 'number' ? endTime : new Date(endTime).getTime()
  return Number.isFinite(targetTime) ? Date.now() >= targetTime : false
}

/**
 * Renders the Chain Offer Dialog mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ChainOfferDialog = ({
  isOpen,
  imageSrc,
  endTime,
  title,
  items,
  termsUrl,
  onClose,
  onItemButtonClick,
  onCountdownEnd,
  className = '',
  animationType = 'none',
}: ChainOfferDialogProps) => {
  const animation = useDialogAnimation(animationType)
  const [isExpired, setIsExpired] = useState(() => isExpiredEndTime(endTime))

  useEffect(() => {
    setIsExpired(isExpiredEndTime(endTime))
  }, [endTime])

  const handleCountdownEnd = useCallback(() => {
    setIsExpired(true)
    onCountdownEnd?.()
  }, [onCountdownEnd])

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size='full'
      showCloseButton={true}
      closeOnBackdropClick={true}
      closeOnEscape={true}
      /* Native backdrop: opacity 0.9, backgroundColor: #1D092FE5 (purple with alpha) */
      backdropClassName='!bg-[var(--color-offer-chain-backdrop)]'
    >
      {/* Native: card paddingHorizontal 0, paddingBottom 0 - container handles padding */}
      <Modal.Content className={`p-[var(--offer-chain-padding)] ${className}`}>
        <LazyMotion features={domAnimation}>
          {/* Stagger container wrapping all content; reveal is gated by the popup open animation */}
          <PopupRevealStagger
            key={`chain-offer-stagger-${animationType}`}
            variants={animation.containerVariants}
            className='flex flex-col flex-1 min-h-0'
          >
            {/* Header - Production: flex column, align center, text-align center */}
            <Modal.Header>
              {/* Header Image Box - Production mobile (xxs): padding 0, margin-bottom 12px */}
              <m.div
                variants={animation.layer1Variants}
                className='relative mb-3 w-full flex justify-center box-border'
              >
                {/* Production: headerImage aspectRatio: 382/121 ≈ 3.16:1 */}
                <img alt={title} className='aspect-[382/121] object-contain w-full h-auto block' src={imageSrc} />

                {/* Timer Box - Production: absolute, left/right 0, bottom 0, flex justify-center */}
                <m.div
                  className='absolute left-0 right-0 bottom-0 flex justify-center pointer-events-none'
                  key='timer'
                  variants={animation.layer1Variants}
                >
                  <ChainOfferTimer endTime={endTime} onCountdownEnd={handleCountdownEnd} />
                </m.div>
              </m.div>

              {/* Title - Production: margin 12px 0, fontSize 16, fontWeight bold, lineHeight 1.2, color base-50 */}
              {title && (
                <m.div key='title' variants={animation.layer1Variants}>
                  <Text variant='body' weight='bold' className='my-3 leading-[1.2] text-[var(--color-base-50)]'>
                    {title}
                  </Text>
                </m.div>
              )}
            </Modal.Header>

            {/* Items container - Native: list rowGap: 12px */}
            <section className='flex flex-col items-center gap-[var(--offer-chain-list-gap)] overflow-y-auto overflow-x-hidden overscroll-contain w-full flex-1 pb-1.5 mb-2.5 scrollbar-hide'>
              {/* Each item is staggered */}
              {items.map((item, index) => (
                <m.div style={{ width: '100%' }} key={item.id} variants={animation.layer2Variants}>
                  <ChainOfferMapItem
                    key={item.id}
                    {...item}
                    canInteract={(item.canInteract ?? true) && !isExpired}
                    isLast={index === items.length - 1}
                    onButtonClick={onItemButtonClick}
                    animationVariants={animation.layer2Variants}
                  />
                </m.div>
              ))}
            </section>

            {/* Footer - Native: termsLink { marginTop: -10px, paddingVertical: 12px, paddingHorizontal: 8px,
                fontSize: 11, fontWeight: 500, underline, color: theme.text (#ECC3FF = base-50), marginBottom: 12px } */}
            {termsUrl && (
              <Modal.Footer>
                <m.div key='footer' variants={animation.layer2Variants}>
                  <Button
                    data-testid='chain-offer-dialog-open'
                    variant='link'
                    size='sm'
                    className='text-[11px] font-medium py-[12px] px-[8px] -mt-[10px] mb-[12px]'
                    onClick={() => window.open(termsUrl, '_blank', 'noopener,noreferrer')}
                  >
                    Terms & Conditions
                  </Button>
                </m.div>
              </Modal.Footer>
            )}
          </PopupRevealStagger>
        </LazyMotion>
      </Modal.Content>
    </Modal>
  )
}
