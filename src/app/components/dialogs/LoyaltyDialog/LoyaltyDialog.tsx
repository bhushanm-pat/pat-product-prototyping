import { m, LazyMotion, domAnimation } from 'motion/react'
import { useMemo } from 'react'

import { getRevealAnimation } from '@/app/animations/revealAnimations'
import { cn } from '@/app/utils/cn'
import { useAnimationParametersActions } from '@/app/stores/core/useAnimationParametersStore'
import { applyAnimationParameters } from '@/app/utils/applyAnimationParameters'
import { Modal, Button } from '@/app/components/ui'

import { LoyaltyCurrentLevelCard } from './LoyaltyCurrentLevelCard'
import { LoyaltyXPCard } from './LoyaltyXPCard'

import type { LoyaltyDialogProps } from '@/app/types/loyalty.d'

/**
 * LoyaltyDialog displays the user's loyalty program progress.
 *
 * Based on native PlayFame LoyaltyProgressModalContent.
 */
export function LoyaltyDialog({
  isOpen,
  onClose,
  levelType,
  levelCurrent,
  levelNext,
  progressPercentage,
  percentageDecimals = 0,
  xpCurrent,
  xpVariant,
  detailsUrl,
  termsUrl,
  headerImageSrc,
  starlightImageSrc,
  animationType = 'none',
  className,
}: LoyaltyDialogProps) {
  const { getParameters } = useAnimationParametersActions()

  const animation = useMemo(() => {
    const baseAnimation = getRevealAnimation(animationType)
    const parameters = getParameters(animationType)
    return applyAnimationParameters(baseAnimation, parameters)
  }, [animationType, getParameters])

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size='full'
      showCloseButton={true}
      closeOnBackdropClick={true}
      closeOnEscape={true}
    >
      <Modal.Content className={cn('p-0', className)}>
        <LazyMotion features={domAnimation}>
          {/* .root - matches production LoyaltyProgressDialogV1.module.scss */}
          <m.div
            key={`loyalty-stagger-${animationType}`}
            variants={animation.containerVariants}
            initial='hidden'
            animate='visible'
            className={cn(
              'flex flex-col items-center',
              'gap-3', // --loyalty-progress-dialog-content-gap: 0.75rem (12px)
            )}
          >
            {/* LoyaltyLogo - matches production LoyaltyLogo component */}
            {/* .root: max-width: var(--loyalty-loyalty-logo-max-width, 16rem) = 256px */}
            {headerImageSrc && (
              <m.div
                variants={animation.layer1Variants}
                className='relative flex justify-center self-center max-w-[16rem]'
              >
                <img src={headerImageSrc} alt='Fame Club' className='relative w-full h-auto object-contain' />
              </m.div>
            )}

            {/* .title - matches production LoyaltyProgressDialogV1.module.scss */}
            <m.h2
              variants={animation.layer1Variants}
              className='text-center uppercase font-bold text-2xl leading-[120%] text-[var(--color-base-50)]'
            >
              Fame Club
            </m.h2>

            {/* .description - matches production */}
            <m.p
              variants={animation.layer1Variants}
              className='text-center px-4 text-base font-normal leading-[140%] text-[var(--color-base-50)]'
            >
              Keep racking up {xpVariant.variantName} to hit the next level and unlock even bigger rewards!
            </m.p>

            {/* ProgressCard */}
            <m.div variants={animation.layer2Variants} className='w-full px-4'>
              <LoyaltyCurrentLevelCard
                levelType={levelType}
                levelCurrent={levelCurrent}
                levelNext={levelNext}
                progressPercentage={progressPercentage}
                percentageDecimals={percentageDecimals}
                starlightImageSrc={starlightImageSrc}
              />
            </m.div>

            {/* LevelInfoCard */}
            <m.div variants={animation.layer2Variants} className='w-full px-4'>
              <LoyaltyXPCard xpCurrent={xpCurrent} xpVariant={xpVariant} />
            </m.div>

            {/* .footer with action links */}
            {(detailsUrl || termsUrl) && (
              <m.footer variants={animation.layer2Variants} className='flex justify-center items-center gap-2'>
                {detailsUrl && (
                  <Button
                    data-testid='loyalty-dialog-open'
                    variant='outline'
                    size='sm'
                    onClick={() => window.open(detailsUrl, '_blank', 'noopener,noreferrer')}
                    className='py-0.5 px-2.5 leading-[140%]'
                  >
                    Learn More
                  </Button>
                )}
                {termsUrl && (
                  <Button
                    data-testid='loyalty-dialog-open-2'
                    variant='link'
                    size='sm'
                    onClick={() => window.open(termsUrl, '_blank', 'noopener,noreferrer')}
                    className='py-0.5 px-2.5 leading-[140%]'
                  >
                    Terms & Conditions
                  </Button>
                )}
              </m.footer>
            )}
          </m.div>
        </LazyMotion>
      </Modal.Content>
    </Modal>
  )
}

// Re-export sub-components
export { LoyaltyLevelIcon } from './LoyaltyLevelIcon'
export { LoyaltyProgressBar } from './LoyaltyProgressBar'
export { LoyaltyCurrentLevelCard } from './LoyaltyCurrentLevelCard'
export { LoyaltyXPCard } from './LoyaltyXPCard'

// Re-export types
export type { LoyaltyDialogProps } from '@/app/types/loyalty.d'
