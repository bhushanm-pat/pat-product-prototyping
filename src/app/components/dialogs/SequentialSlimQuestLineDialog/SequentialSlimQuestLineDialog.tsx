import { useCallback, useEffect, useMemo, useRef } from 'react'
import { m, LazyMotion, domAnimation } from 'motion/react'
import { getRevealAnimation } from '@/app/animations/revealAnimations'
import { Button, Modal } from '@/app/components/ui'
import { BrandDialogIcon } from '@/app/components/shared/BrandDialogIcon'
import { PopupRevealStagger } from '@/app/components/shared/PopupRevealStagger'
import { SequentialSlimInfoTooltip } from '@/app/components/dialogs/SequentialSlimQuestLineDialog/SequentialSlimInfoTooltip'
import { QuestlineTimer } from '@/app/components/dialogs/QuestLineDialog/QuestlineTimer'
import { useAnimationParametersActions } from '@/app/stores/core/useAnimationParametersStore'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import type { QuestLineDialogProps } from '@/app/types/questline'
import { applyAnimationParameters } from '@/app/utils/applyAnimationParameters'
import { cn } from '@/app/utils/cn'
import {
  resolveMegaBonanzaQuestlineHeaderImage,
  resolveMegaBonanzaQuestlineLockedBadge,
} from '@/app/utils/megabonanzaQuestlineAssets'
import {
  resolveSequentialSlimHeaderImage,
  resolveSequentialSlimLockedBadge,
} from '@/app/utils/sequentialSlimBrandAssets'
import { useBrandSelection } from '@/app/brands'
import { SequentialSlimQuestCard } from './SequentialSlimQuestCard'
import { getPrimaryAction, getPrimaryActionLabel } from './sequentialSlimQuestlineModel'
import './SequentialSlimQuestLineDialog.css'

/**
 * Compact Sequential Slim questline dialog.
 *
 * Matches production behavior at mock fidelity: ordered slim cards, single footer action,
 * claim-all quest rewards, bonus claim, timer, completed/lost headers, and optional header link-back.
 */
export const SequentialSlimQuestLineDialog = ({
  isOpen,
  title,
  headerImageUrl,
  completedHeaderUrl,
  listHeaderImageUrlUserLost,
  overallStatus,
  activeQuestIndex,
  endTime,
  timerLabel = 'Ends in',
  shouldShowTimer = true,
  quests,
  bonusReward,
  termsUrl,
  linkBackToSelectedQuestlineTemplateCode,
  onHeaderLinkClick,
  onClose,
  onQuestAction,
  onClaimBonus,
  animationType = 'none',
}: QuestLineDialogProps) => {
  const { getParameters } = useAnimationParametersActions()
  const { activeBrandId } = useBrandSelection()
  const questRefsRef = useRef<Map<string, HTMLDivElement | null>>(new Map())
  const { clearTimeouts: clearScrollTimer, scheduleTimeout: scheduleScrollTimer } = useTimeoutRegistry()

  const sortedQuests = useMemo(() => [...quests].sort((a, b) => a.ranking - b.ranking), [quests])
  const allQuestsCompleted = sortedQuests.length > 0 && sortedQuests.every((quest) => quest.status === 'completed')
  const activeQuestCode =
    typeof activeQuestIndex === 'number'
      ? sortedQuests[activeQuestIndex]?.questCode
      : sortedQuests.find((q) => q.status === 'in_progress')?.questCode
  const activeQuest = sortedQuests.find(
    (quest) => quest.questCode === activeQuestCode || quest.status === 'in_progress',
  )
  const primaryAction = getPrimaryAction(sortedQuests, bonusReward, overallStatus)
  const isClaimAction = primaryAction === 'claim_quests'
  const resolvedHeaderImage =
    resolveSequentialSlimHeaderImage(activeBrandId, overallStatus) ??
    resolveMegaBonanzaQuestlineHeaderImage({
      brandId: activeBrandId,
      kind: 'sequential',
      headerImageUrl,
      completedHeaderUrl,
      listHeaderImageUrlUserLost,
      overallStatus,
    })
  const lockedBadgeUrl =
    resolveSequentialSlimLockedBadge(activeBrandId) ?? resolveMegaBonanzaQuestlineLockedBadge(activeBrandId)

  const animation = useMemo(() => {
    const baseAnimation = getRevealAnimation(animationType)
    const parameters = getParameters(animationType)
    return applyAnimationParameters(baseAnimation, parameters)
  }, [animationType, getParameters])

  const handlePrimaryAction = () => {
    switch (primaryAction) {
      case 'go':
        if (activeQuest) onQuestAction?.(activeQuest.questCode, 'go')
        break
      case 'claim_quests':
        sortedQuests
          .filter((quest) => quest.status === 'unclaimed')
          .forEach((quest) => {
            onQuestAction?.(quest.questCode, 'claim')
          })
        break
      case 'claim_bonus':
        onClaimBonus?.()
        break
      case 'close':
        onClose()
        break
      case 'none':
        break
    }
  }

  const createQuestRefCallback = useCallback(
    (questCode: string) => (element: HTMLDivElement | null) => {
      if (element) {
        questRefsRef.current.set(questCode, element)
      } else {
        questRefsRef.current.delete(questCode)
      }
    },
    [],
  )

  useEffect(() => {
    const targetQuest = sortedQuests.find((quest) =>
      isClaimAction ? quest.status === 'unclaimed' : quest.questCode === activeQuest?.questCode,
    )
    const targetElement = targetQuest ? questRefsRef.current.get(targetQuest.questCode) : null
    if (!targetElement) return

    clearScrollTimer()
    scheduleScrollTimer(() => {
      if (typeof targetElement.scrollIntoView === 'function') {
        targetElement.scrollIntoView({ block: 'start', behavior: 'smooth' })
      }
    }, 300)
    return clearScrollTimer
  }, [activeQuest?.questCode, isClaimAction, sortedQuests, clearScrollTimer, scheduleScrollTimer])

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size='full'
      showCloseButton={false}
      closeOnBackdropClick={true}
      closeOnEscape={true}
    >
      <Modal.Content className='sequential-slim-dialog__content max-h-[calc(100vh-40px)] max-w-[30rem] overflow-hidden p-0'>
        <LazyMotion features={domAnimation}>
          <PopupRevealStagger
            data-testid='sequential-slim-dialog'
            key={`sequential-slim-${animationType}`}
            variants={animation.containerVariants}
            className='sequential-slim-dialog relative flex w-full max-w-[30rem] flex-col items-center overflow-visible'
          >
            <div className='sequential-slim-dialog__header relative w-full'>
              {linkBackToSelectedQuestlineTemplateCode && onHeaderLinkClick ? (
                <button
                  data-testid='sequential-slim-header-link'
                  type='button'
                  onClick={onHeaderLinkClick}
                  className='sequential-slim-dialog__header-link block w-full bg-transparent p-0'
                  aria-label={`Open linked questline ${linkBackToSelectedQuestlineTemplateCode}`}
                >
                  <img
                    src={resolvedHeaderImage}
                    alt={title}
                    className='sequential-slim-dialog__header-image w-full object-contain'
                  />
                </button>
              ) : (
                <img
                  src={resolvedHeaderImage}
                  alt={title}
                  className='sequential-slim-dialog__header-image w-full object-contain'
                />
              )}

              <SequentialSlimInfoTooltip questCount={sortedQuests.length} />

              <button
                data-testid='sequential-slim-dialog-close'
                type='button'
                onClick={onClose}
                className='sequential-slim-dialog__close absolute right-2 top-2 z-10 flex size-11 items-center justify-center rounded-full bg-transparent p-0 text-[var(--color-base-40)] transition-colors hover:text-[var(--color-base-100)]'
                aria-label='Close modal'
                style={{ minHeight: 44, minWidth: 44 }}
              >
                <BrandDialogIcon type='close' size={18} strokeWidth={2.75} />
              </button>
            </div>

            <div className='sequential-slim-dialog__body flex w-full min-h-0 flex-1 flex-col items-center gap-3'>
              <m.div
                variants={animation.layer2Variants}
                className={cn(
                  'sequential-slim-dialog__quest-shell relative mb-2 w-full overflow-hidden rounded-b-3xl',
                  sortedQuests.length > 3 &&
                    'after:pointer-events-none after:absolute after:inset-0 after:z-[2] after:rounded-b-3xl after:shadow-[inset_0_0_3rem_var(--color-active-overlay)]',
                )}
              >
                <div
                  data-testid='sequential-slim-quest-list'
                  className='sequential-slim-dialog__quest-list flex max-h-[21.25rem] w-full flex-col items-center gap-4 overflow-y-auto rounded-b-3xl bg-[image:var(--gradient-header)] px-4 pb-8 pt-4 scrollbar-hide'
                >
                  {sortedQuests.map((quest, index) => {
                    const isActive =
                      (isClaimAction && quest.status === 'unclaimed') ||
                      quest.questCode === activeQuestCode ||
                      (activeQuestCode === undefined && index === 0)

                    return (
                      <SequentialSlimQuestCard
                        key={quest.questCode}
                        quest={quest}
                        brandId={activeBrandId}
                        isActive={isActive}
                        isLast={index === sortedQuests.length - 1}
                        lockedBadgeUrl={lockedBadgeUrl}
                        refCallback={createQuestRefCallback(quest.questCode)}
                      />
                    )
                  })}
                </div>
              </m.div>

              <m.div
                variants={animation.layer3Variants}
                className='sequential-slim-dialog__footer flex w-full flex-col items-center gap-2 px-4 pb-2'
              >
                <Button
                  data-testid='sequential-slim-primary-action'
                  variant={primaryAction === 'claim_quests' || primaryAction === 'claim_bonus' ? 'action' : 'cta'}
                  size='md'
                  fullWidth
                  className={`sequential-slim-dialog__primary-action sequential-slim-dialog__primary-action--${primaryAction} max-w-[23.75rem]`}
                  data-action={primaryAction}
                  disabled={primaryAction === 'none'}
                  onClick={handlePrimaryAction}
                >
                  {getPrimaryActionLabel(primaryAction)}
                </Button>

                {shouldShowTimer && (
                  <QuestlineTimer
                    endTime={endTime}
                    timerLabel={timerLabel}
                    allQuestsCompleted={allQuestsCompleted}
                    className='sequential-slim-dialog__timer mt-1'
                  />
                )}

                {termsUrl && (
                  <Button
                    data-testid='sequential-slim-terms'
                    variant='link'
                    size='sm'
                    className='sequential-slim-dialog__terms self-center text-[0.65rem] font-bold text-[var(--color-base-70)]'
                    onClick={() => window.open(termsUrl, '_blank', 'noopener,noreferrer')}
                  >
                    Terms & Conditions
                  </Button>
                )}
              </m.div>
            </div>
          </PopupRevealStagger>
        </LazyMotion>
      </Modal.Content>
    </Modal>
  )
}
