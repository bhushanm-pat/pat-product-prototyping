import { m, LazyMotion, domAnimation } from 'motion/react'
import type { ReactNode, RefObject } from 'react'

import type { RevealAnimation } from '@/app/animations/revealAnimations'
import { PopupRevealStagger } from '@/app/components/shared/PopupRevealStagger'
import { QuestlineTimer } from '@/app/components/dialogs/QuestLineDialog/QuestlineTimer'
import { Modal, Text, Button, type ButtonVariant } from '@/app/components/ui'
import type { BonusReward, QuestLineDialogProps, QuestStatus } from '@/app/types/questline'
import { sx } from '@/shared/utils/sx'
import { SimpleQuestRewards } from './SimpleQuestRewards'

/**
 * CSS variable tokens from tailwind.css / tokens.css.
 * All colors now reference theme tokens for easy theming.
 */
const TOKENS = {
  // Quest-specific backgrounds
  questCardBg: 'var(--color-questline-background)', // brand-scoped quest card bg
  questBorder: 'var(--color-base-10)', // #4A1776 approximation
  progressBg: 'var(--color-tournament-card-border)', // #7A468E
  progressFill: 'var(--color-green-400)', // #c6ff77
  // Text colors
  text: 'var(--color-base-50)', // #ECC3FF
  subTextLight: 'var(--color-base-60)', // #EFD7FA
  linkDark: 'var(--color-base-40)', // #CEB6D8 approximation
  // Disabled button
  disabledBg: 'var(--color-tournament-card-border)', // #7A468E
  disabledBorder: 'var(--color-base-10)', // #4A1776
}

interface SimpleQuestDialogPartsProps {
  isOpen: boolean
  title: string
  description: string
  resolvedHeaderImageUrl: string
  endTime: string | number
  timerLabel: NonNullable<QuestLineDialogProps['timerLabel']>
  shouldShowTimer: boolean
  progress: number
  bonusReward: BonusReward
  completedQuests: number
  status: QuestStatus
  termsUrl?: string
  animationType: NonNullable<QuestLineDialogProps['animationType']>
  animation: RevealAnimation
  actionButtonText: string
  buttonVariant: ButtonVariant
  actionButtonRef: RefObject<HTMLButtonElement | null>
  celebrationLayer?: ReactNode
  onActionClick: () => void
  onClose: () => void
  onTermsClick: () => void
}

/**
 * Renders the presentational markup for the Simple Quest Dialog.
 *
 * @param props - Derived dialog state, animation variants, and shell-owned callbacks.
 * @returns JSX for the Simple Quest Dialog chrome, cards, action, footer, and celebration layer.
 */
export function SimpleQuestDialogParts({
  isOpen,
  title,
  description,
  resolvedHeaderImageUrl,
  endTime,
  timerLabel,
  shouldShowTimer,
  progress,
  bonusReward,
  completedQuests,
  status,
  termsUrl,
  animationType,
  animation,
  actionButtonText,
  buttonVariant,
  actionButtonRef,
  celebrationLayer,
  onActionClick,
  onClose,
  onTermsClick,
}: SimpleQuestDialogPartsProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size='full'
      showCloseButton={true}
      closeOnBackdropClick={true}
      closeOnEscape={true}
    >
      <Modal.Content className='simple-quest-dialog__content p-0'>
        <LazyMotion features={domAnimation}>
          <PopupRevealStagger
            key={`simple-quest-stagger-${animationType}`}
            variants={animation.containerVariants}
            className='simple-quest-dialog flex flex-col flex-1 min-h-0 items-center'
            data-status={status}
          >
            {/* Header Image - Native: marginBottom: 14 */}
            <Modal.Header className='flex flex-col items-center'>
              <m.img
                src={resolvedHeaderImageUrl}
                alt={title}
                className='simple-quest-dialog__header-image w-[321px] h-auto max-w-full'
                style={sx({ marginBottom: '14px' })}
                variants={animation.layer1Variants}
              />

              {/* Timer - Native: marginBottom: 12 */}
              {/* Production behavior: Timer shows when overallStatus is in_progress, unclaimed, or claimed
                  Timer is hidden when overallStatus is completed or expired */}
              {shouldShowTimer && (
                <m.div key='timer' variants={animation.layer1Variants} style={sx({ marginBottom: '12px' })}>
                  <QuestlineTimer endTime={endTime} timerLabel={timerLabel} />
                </m.div>
              )}
            </Modal.Header>

            {/* Content wrapper - Native: block padding: 16 */}
            <div className='simple-quest-dialog__cards w-full flex flex-col px-4' style={sx({ gap: '8px' })}>
              {/* Task Section Card */}
              {/* Native: bg #3A125DD9, border #4A1776, borderWidth: 2, borderRadius: 8 */}
              <m.div
                key='task'
                variants={animation.layer2Variants}
                className='simple-quest-dialog__card simple-quest-dialog__task-card w-full flex flex-col rounded-lg overflow-hidden'
                style={sx({
                  backgroundColor: TOKENS.questCardBg,
                  border: `2px solid ${TOKENS.questBorder}`,
                })}
              >
                {/* Native: block padding: 16 */}
                <div className='flex flex-col items-center text-center w-full' style={sx({ padding: '16px' })}>
                  {/* Native: title { color: #ECC3FF, fontWeight: 700, fontSize: 14, textAlign: center } */}
                  <Text
                    as='h3'
                    variant='caption'
                    weight='bold'
                    className='simple-quest-dialog__section-title uppercase tracking-wider'
                    style={sx({ color: TOKENS.text, fontSize: '14px', marginBottom: '12px' })}
                  >
                    DO THIS
                  </Text>

                  {/* Native: description { marginBottom: 16, marginTop: 4 } */}
                  <div style={sx({ marginBottom: '16px', marginTop: '4px' })}>
                    {/* Native: description { color: #EFD7FA, fontWeight: 400, fontSize: 16, textAlign: center } */}
                    <Text
                      variant='body'
                      className='simple-quest-dialog__description max-w-[380px] text-center'
                      style={sx({ color: TOKENS.subTextLight, fontSize: '16px', fontWeight: 400 })}
                    >
                      {description}
                    </Text>
                  </div>

                  {/* Progress Bar - Native: bg #7A468E (buttonDefaultColor), fill green */}
                  <div className='flex items-center w-full' style={sx({ gap: '8px' })}>
                    <div
                      className='simple-quest-dialog__progress-track flex-1 h-2 rounded overflow-hidden relative'
                      style={sx({ backgroundColor: TOKENS.progressBg })}
                    >
                      <div
                        className='simple-quest-dialog__progress-fill h-full rounded transition-[width] duration-300 ease-out'
                        style={sx({
                          width: `${String(progress)}%`,
                          backgroundColor: TOKENS.progressFill,
                        })}
                      />
                    </div>
                    <Text
                      variant='caption'
                      weight='bold'
                      className='simple-quest-dialog__progress-text min-w-[2rem] text-right'
                      style={sx({ color: TOKENS.text })}
                    >
                      {Math.round(progress)}%
                    </Text>
                  </div>
                </div>
              </m.div>

              {/* Reward Section Card */}
              <m.div
                key='rewards'
                variants={animation.layer2Variants}
                className='simple-quest-dialog__card simple-quest-dialog__reward-card w-full flex flex-col rounded-lg overflow-hidden'
                style={sx({
                  backgroundColor: TOKENS.questCardBg,
                  border: `2px solid ${TOKENS.questBorder}`,
                })}
              >
                <div className='flex flex-col items-center text-center w-full' style={sx({ padding: '16px' })}>
                  <Text
                    as='h3'
                    variant='caption'
                    weight='bold'
                    className='simple-quest-dialog__section-title uppercase tracking-wider'
                    style={sx({ color: TOKENS.text, fontSize: '14px', marginBottom: '12px' })}
                  >
                    TO GET THIS
                  </Text>
                  <div className='w-full'>
                    <SimpleQuestRewards {...bonusReward} completedQuests={completedQuests} />
                  </div>
                </div>
              </m.div>
            </div>

            {/* Action Button - Native: buttonContainer marginTop: 8 */}
            {status !== 'locked' && (
              <m.div variants={animation.layer2Variants} key='button' style={sx({ marginTop: '8px' })}>
                <Button
                  data-testid='simple-quest-dialog-action-click'
                  ref={actionButtonRef}
                  variant={buttonVariant}
                  size='md'
                  onClick={onActionClick}
                  aria-label={`${actionButtonText} quest`}
                  disabled={status === 'completed'}
                  className={`simple-quest-dialog__action simple-quest-dialog__action--${status} uppercase font-black`}
                  style={
                    status === 'completed'
                      ? {
                          backgroundColor: TOKENS.disabledBg,
                          color: TOKENS.text,
                          borderColor: TOKENS.disabledBorder,
                          boxShadow: 'none',
                        }
                      : undefined
                  }
                >
                  {actionButtonText}
                </Button>
              </m.div>
            )}

            {/* Footer - Native: termsText { marginTop: 14, fontSize: 10, fontWeight: 700, underline, color: #CEB6D8 } */}
            {termsUrl && (
              <Modal.Footer className='mb-4 text-center' style={sx({ marginTop: '14px' })}>
                <m.div key='footer' variants={animation.layer2Variants}>
                  <Button
                    data-testid='simple-quest-dialog-open'
                    variant='link'
                    size='sm'
                    className='simple-quest-dialog__terms underline hover:text-white'
                    style={sx({ fontSize: '10px', fontWeight: 700, color: TOKENS.linkDark })}
                    onClick={onTermsClick}
                  >
                    Terms & Conditions
                  </Button>
                </m.div>
              </Modal.Footer>
            )}
          </PopupRevealStagger>
        </LazyMotion>

        {celebrationLayer}
      </Modal.Content>
    </Modal>
  )
}
