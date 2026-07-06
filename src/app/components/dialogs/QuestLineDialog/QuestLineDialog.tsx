import { m, LazyMotion, domAnimation } from 'motion/react'
import { useMemo } from 'react'
import { getRevealAnimation } from '@/app/animations/revealAnimations'
import { useAnimationParametersActions } from '@/app/stores/core/useAnimationParametersStore'
import type { QuestLineDialogProps } from '@/app/types/questline'
import { applyAnimationParameters } from '@/app/utils/applyAnimationParameters'
import { resolveMegaBonanzaQuestlineHeaderImage } from '@/app/utils/megabonanzaQuestlineAssets'
import { useBrandSelection } from '@/app/brands'
import { Modal, Text, Button } from '@/app/components/ui'
import { BrandDialogIcon } from '@/app/components/shared/BrandDialogIcon'
import { PopupRevealStagger } from '@/app/components/shared/PopupRevealStagger'
import { BonusRewards } from './BonusRewards'
import { MilestoneProgressBar } from './MilestoneProgressBar'
import { QuestCard } from './QuestCard'
import { QuestlineTimer } from './QuestlineTimer'

/**
 * QuestLineDialog - Native styling reference (QuestlineModalContent/styles.ts):
 *
 * EXACT NATIVE VALUES:
 * - headerImg: marginBottom: 14
 * - timerContainer: marginBottom: 12
 * - description: marginBottom: 24, color: #EFD7FA (subTextLight), fontSize: 16
 * - termsText: marginTop: 14, fontSize: 10, fontWeight: 700, underline, color: #CEB6D8 (linkDark)
 */

export const QuestLineDialog = ({
  isOpen,
  title,
  description,
  headerImageUrl,
  completedHeaderUrl,
  listHeaderImageUrlUserLost,
  overallStatus,
  endTime,
  timerLabel = 'Ends in',
  shouldShowTimer = true,
  quests,
  bonusReward,
  termsUrl,
  onClose,
  onQuestAction,
  onClaimBonus,
  animationType = 'none',
}: QuestLineDialogProps) => {
  const { getParameters } = useAnimationParametersActions()
  const { activeBrandId } = useBrandSelection()

  // Count quests where progress reached 100% (status is 'unclaimed' or 'completed')
  // This is different from "claimed" - progress completion unlocks rewards
  const completedQuests = useMemo(
    () => quests.filter((quest) => quest.status === 'unclaimed' || quest.status === 'completed').length,
    [quests],
  )

  // Check if ALL quests have reached 100% progress
  // When true, timer shows frozen "00:00:00" instead of active countdown
  const allQuestsCompleted = completedQuests === quests.length && quests.length > 0

  const animation = useMemo(() => {
    const baseAnimation = getRevealAnimation(animationType)
    const parameters = getParameters(animationType)
    return applyAnimationParameters(baseAnimation, parameters)
  }, [animationType, getParameters])

  const resolvedHeaderImageUrl = resolveMegaBonanzaQuestlineHeaderImage({
    brandId: activeBrandId,
    kind: 'list',
    headerImageUrl,
    completedHeaderUrl,
    listHeaderImageUrlUserLost,
    overallStatus,
  })

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size='full'
      showCloseButton={false}
      closeOnBackdropClick={true}
      closeOnEscape={true}
    >
      <Modal.Content className='quest-line-dialog__content p-0 max-h-[min(680px,calc(100dvh-140px))] overflow-hidden'>
        <LazyMotion features={domAnimation}>
          <PopupRevealStagger
            data-testid='quest-line-dialog-scroll'
            key={`questline-stagger-${animationType}`}
            variants={animation.containerVariants}
            className='quest-line-dialog flex flex-col flex-1 min-h-0 items-center overflow-y-auto overflow-x-hidden scrollbar-hide'
            style={{ maxHeight: 'inherit' }}
          >
            {/* Close button - positioned top-right, scrolls away with content */}
            <m.button
              data-testid='quest-line-dialog-close-modal'
              type='button'
              onClick={onClose}
              className='quest-line-dialog__close self-end mr-[14px] mt-2 mb-[-44px] z-10 flex size-11 items-center justify-center rounded-full bg-[var(--color-base-0)]/70 p-0 text-[var(--color-base-60)] transition-colors duration-150 hover:text-[var(--color-base-100)]'
              aria-label='Close modal'
              style={{ minHeight: 44, minWidth: 44 }}
            >
              <BrandDialogIcon type='close' size={18} strokeWidth={2.75} />
            </m.button>

            {/* Header Image - Native: marginBottom: 14 */}
            <Modal.Header className='flex flex-col items-center'>
              <m.img
                src={resolvedHeaderImageUrl}
                alt={title}
                className='quest-line-dialog__header-image w-[321px] h-auto max-w-full mb-[var(--questline-header-img-margin-b)]'
                key='header-image'
                variants={animation.layer1Variants}
              />

              {/* Timer - Native: marginBottom: 12 */}
              {/* Production behavior:
                  - Timer shows when overallStatus is in_progress, unclaimed, or claimed
                  - Timer is hidden when overallStatus is completed or expired
                  - When all quests reach 100%, timer shows frozen "00:00:00"
              */}
              {shouldShowTimer && (
                <m.div
                  key='timer'
                  variants={animation.layer1Variants}
                  className='mb-[var(--questline-timer-wrapper-margin-b)]'
                >
                  <QuestlineTimer endTime={endTime} timerLabel={timerLabel} allQuestsCompleted={allQuestsCompleted} />
                </m.div>
              )}

              {/* Description - Native: marginBottom: 24 */}
              <m.div
                className='mb-[var(--questline-description-margin-b)] p-0'
                key='description'
                variants={animation.layer1Variants}
              >
                <Text
                  variant='body'
                  className='quest-line-dialog__description max-w-[380px] text-center text-sm text-[var(--color-base-60)]'
                >
                  {description}
                </Text>
              </m.div>
            </Modal.Header>

            {/* Bonus Rewards */}
            <m.div style={{ width: '100%' }} key='bonus-rewards' variants={animation.layer1Variants}>
              <BonusRewards {...bonusReward} completedQuests={completedQuests} onClaim={onClaimBonus} />
            </m.div>

            {/* Progress Bar */}
            <m.div style={{ width: '100%' }} key='progress-bar' variants={animation.layer3Variants}>
              <MilestoneProgressBar totalQuests={quests.length} completedQuests={completedQuests} />
            </m.div>

            {/* Quest Cards */}
            <div className='flex flex-col w-full p-0 items-center'>
              {quests.map((quest) => (
                <m.div style={{ width: '100%' }} key={quest.questCode} variants={animation.layer2Variants}>
                  <QuestCard {...quest} onAction={onQuestAction} />
                </m.div>
              ))}
            </div>

            {/* Footer - Native: termsText { marginTop: 14, fontSize: 10, fontWeight: 700, underline, color: #CEB6D8 } */}
            {termsUrl && (
              <Modal.Footer className='mb-4 text-center mt-[var(--questline-terms-margin-t)]'>
                <m.div key='footer' variants={animation.layer2Variants}>
                  <Button
                    data-testid='quest-line-dialog-open'
                    variant='link'
                    size='sm'
                    className='quest-line-dialog__terms underline hover:text-white text-[10px] font-bold text-[var(--color-base-70)]'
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
