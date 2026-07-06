import { useMemo, useRef, useState } from 'react'
import { getRevealAnimation } from '@/app/animations/revealAnimations'
import { useAnimationParametersActions } from '@/app/stores/core/useAnimationParametersStore'
import type { QuestLineDialogProps } from '@/app/types/questline'
import { applyAnimationParameters } from '@/app/utils/applyAnimationParameters'
import { resolveMegaBonanzaQuestlineHeaderImage } from '@/app/utils/megabonanzaQuestlineAssets'
import { ModalCelebrationsCoinsFountain } from '@/app/components/rewards/modal-celebrations/framer/ModalCelebrationsCoinsFountain'
import { useBrandSelection } from '@/app/brands'
import { SimpleQuestDialogParts } from './SimpleQuestDialog.parts'

/**
 * SimpleQuestDialog - Native styling reference (SimpleListWithBonuses/styles.ts):
 *
 * EXACT NATIVE VALUES:
 * - rewards.backgroundColor: #3A125DD9 (questlineBackground with 85% alpha)
 * - rewards.borderColor: #4A1776 (questLineBorder - DARK PURPLE, NOT CYAN)
 * - rewards.borderWidth: 2
 * - rewards.borderRadius: 8 (top corners only in native, we use all corners)
 * - rewardsTitle.backgroundColor: #7A468E (questLineHeaderBackground)
 * - rewardsTitle.paddingVertical: 10
 * - title.color: #ECC3FF (theme.text)
 * - title.fontSize: 14, fontWeight: 700
 * - description.color: #EFD7FA (subTextLight)
 * - description.fontSize: 16, fontWeight: 400
 * - description.marginBottom: 16, marginTop: 4
 * - headerImg.marginBottom: 14
 * - timerContainer.marginBottom: 12
 * - buttonContainer.marginTop: 8
 * - termsText.marginTop: 14, fontSize: 10, fontWeight: 700, color: #CEB6D8 (linkDark)
 */

/**
 * Renders the Simple Quest Dialog mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const SimpleQuestDialog = ({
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
  const [showCoinFountain, setShowCoinFountain] = useState(false)
  const [fountainOrigin, setFountainOrigin] = useState({ x: 0, y: 0 })
  const [animationKey, setAnimationKey] = useState(0)
  const claimButtonRef = useRef<HTMLButtonElement>(null)

  const activeQuest = quests[0] ?? { status: 'locked' as const, progress: 0, questCode: '' }
  const status = activeQuest.status
  const questCode = activeQuest.questCode
  const completedQuests = status === 'completed' ? 1 : 0

  const animation = useMemo(() => {
    const baseAnimation = getRevealAnimation(animationType)
    const parameters = getParameters(animationType)
    return applyAnimationParameters(baseAnimation, parameters)
  }, [animationType, getParameters])

  const resolvedHeaderImageUrl = resolveMegaBonanzaQuestlineHeaderImage({
    brandId: activeBrandId,
    kind: 'simple',
    headerImageUrl,
    completedHeaderUrl,
    listHeaderImageUrlUserLost,
    overallStatus,
  })

  const handleActionClick = () => {
    if (status === 'in_progress') {
      onQuestAction?.(questCode, 'go')
    } else if (status === 'unclaimed') {
      const button = claimButtonRef.current
      if (button) {
        const rect = button.getBoundingClientRect()
        setFountainOrigin({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        })
        setAnimationKey((prev) => prev + 1)
        setShowCoinFountain(true)
      }
      // For simple quest: claim both quest reward (marks as completed) and bonus (actual rewards)
      // This matches production behavior where ClaimButton with type='PER_QUEST_LINE'
      // claims the questline milestone (bonus)
      onQuestAction?.(questCode, 'claim')
      onClaimBonus?.()
    }
  }

  const getActionButtonText = () => {
    switch (status) {
      case 'in_progress':
        return 'Go'
      case 'unclaimed':
        return 'Claim'
      case 'completed':
        return 'Completed'
      default:
        return ''
    }
  }

  // Native button mapping: in_progress = red, unclaimed = cyan
  const getButtonVariant = () => {
    switch (status) {
      case 'in_progress':
        return 'action' as const
      case 'unclaimed':
        return 'cta' as const
      default:
        return 'outline' as const
    }
  }

  const handleTermsClick = () => {
    if (termsUrl) {
      window.open(termsUrl, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <SimpleQuestDialogParts
      isOpen={isOpen}
      title={title}
      description={description}
      resolvedHeaderImageUrl={resolvedHeaderImageUrl}
      endTime={endTime}
      timerLabel={timerLabel}
      shouldShowTimer={shouldShowTimer}
      progress={activeQuest.progress}
      bonusReward={bonusReward}
      completedQuests={completedQuests}
      status={status}
      termsUrl={termsUrl}
      animationType={animationType}
      animation={animation}
      actionButtonText={getActionButtonText()}
      buttonVariant={getButtonVariant()}
      actionButtonRef={claimButtonRef}
      onActionClick={handleActionClick}
      onClose={onClose}
      onTermsClick={handleTermsClick}
      celebrationLayer={
        showCoinFountain ? (
          <ModalCelebrationsCoinsFountain
            key={animationKey}
            originX={fountainOrigin.x}
            originY={fountainOrigin.y}
            onComplete={() => {
              setShowCoinFountain(false)
            }}
          />
        ) : undefined
      }
    />
  )
}
