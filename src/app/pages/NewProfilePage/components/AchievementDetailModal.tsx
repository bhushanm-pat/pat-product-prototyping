import { CircularProgress } from '@/app/components/game/CircularProgress'
import { Button, Modal, ProgressBar } from '@/app/components/ui'
import type { AccountTargetSection } from '../lib/profileLogic'
import { Check, Lock } from 'lucide-react'
import { formatEarnedDate, getModalButtonLabel, getModalStateBadgeLabel } from './profileHelpers'
import { AchievementModalTierPills } from './AchievementSummaryRow'
import type { AchievementItem } from './profileTypes'

/**
 * Full-screen modal showing achievement details, progress, and requirements.
 *
 * @param props.isOpen - Whether the modal is visible
 * @param props.achievement - The achievement to display, or null
 * @param props.ownerContext - Whether the viewer is the profile owner
 * @param props.onClose - Callback to close the modal
 * @param props.onGoToSettings - Callback to navigate to an account settings section
 */
export function AchievementDetailModal({
  isOpen,
  achievement,
  ownerContext,
  onClose,
  onGoToSettings,
}: {
  isOpen: boolean
  achievement: AchievementItem | null
  ownerContext: boolean
  onClose: () => void
  onGoToSettings: (target: AccountTargetSection) => void
}) {
  if (!achievement) {
    return null
  }

  const { state } = achievement
  const progressValue =
    achievement.progressCurrent != null && achievement.progressTarget != null && achievement.progressTarget > 0
      ? (achievement.progressCurrent / achievement.progressTarget) * 100
      : 0
  const nextRequirementTarget = achievement.requirements?.find((requirement) => !requirement.complete)?.targetSection
  const showRing = state === 'in_progress' || state === 'tiered'
  const hasTiers = achievement.maxTier != null && achievement.maxTier > 1
  const buttonLabel = getModalButtonLabel(achievement, ownerContext)
  const canNavigateToSettings = ownerContext && state === 'locked' && nextRequirementTarget != null

  return (
    <Modal isOpen={isOpen} onClose={onClose} size='full' closeOnBackdropClick closeOnEscape>
      <Modal.Content className='achievement-modal'>
        <div data-testid='achievement-detail-surface' className='achievement-modal__surface'>
          {/* Hero Section */}
          <div
            data-testid='achievement-detail-hero'
            className={`achievement-modal__hero achievement-modal__hero--${state}`}
          >
            <div className='achievement-modal__image-wrapper'>
              {showRing && <CircularProgress size={120} strokeWidth={5} progress={progressValue} gapAngle={40} />}
              <span className={`achievement-modal__icon achievement-modal__icon--${state}`}>
                {achievement.imageSrc ? (
                  <img src={achievement.imageSrc} alt='' aria-hidden='true' className='achievement-modal__icon-image' />
                ) : state === 'locked' ? (
                  <Lock size={44} aria-hidden='true' />
                ) : null}
              </span>
            </div>
            <span
              data-testid='achievement-detail-state-badge'
              className={`achievement-modal__state-badge achievement-modal__state-badge--${state}`}
            >
              {getModalStateBadgeLabel(achievement)}
            </span>
          </div>

          {/* Title Block */}
          <div className='achievement-modal__title-block'>
            <h3 data-testid='achievement-detail-title' className='achievement-modal__title'>
              {achievement.title}
            </h3>
            <p className='achievement-modal__subtitle'>{achievement.subtitle}</p>
          </div>

          {/* Body - varies by state */}
          <div className='achievement-modal__body'>
            {/* LOCKED: Checklist */}
            {state === 'locked' && achievement.requirements && (
              <>
                <h4 className='achievement-modal__body-heading'>How to Unlock</h4>
                <div className='achievement-modal__checklist'>
                  {achievement.requirements.map((requirement) => (
                    <div key={requirement.id} className='achievement-modal__checklist-item'>
                      <span
                        className={`achievement-modal__checklist-icon ${
                          requirement.complete
                            ? 'achievement-modal__checklist-icon--done'
                            : 'achievement-modal__checklist-icon--pending'
                        }`}
                        aria-hidden='true'
                      >
                        {requirement.complete ? <Check size={12} /> : <Lock size={10} />}
                      </span>
                      <span>{requirement.label}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* IN PROGRESS: Progress bar + description */}
            {state === 'in_progress' && (
              <>
                <h4 className='achievement-modal__body-heading'>Your Progress</h4>
                <div className='achievement-modal__progress-section'>
                  <div className='achievement-modal__progress-numbers'>
                    <span className='achievement-modal__progress-current'>
                      {String(achievement.progressCurrent ?? 0)}
                    </span>
                    <span className='achievement-modal__progress-target'>
                      / {String(achievement.progressTarget ?? 0)} {achievement.progressUnit ?? ''}
                    </span>
                  </div>
                  <ProgressBar value={progressValue} max={100} size='sm' variant='default' />
                </div>
              </>
            )}

            {/* TIERED: Tier pills + progress + description */}
            {state === 'tiered' && (
              <>
                {hasTiers && <AchievementModalTierPills achievement={achievement} />}
                <div className='achievement-modal__progress-section'>
                  <span className='achievement-modal__progress-label'>
                    {`${String(achievement.progressCurrent ?? 0)}/${String(achievement.progressTarget ?? 0)} ${achievement.progressUnit ?? ''}`}
                  </span>
                  <ProgressBar value={progressValue} max={100} size='sm' variant='default' />
                </div>
              </>
            )}

            {/* COMPLETED: Celebration + tier pills + earned date */}
            {state === 'completed' && (
              <>
                <h4 className='achievement-modal__body-heading'>Achievement Complete</h4>
                {hasTiers && <AchievementModalTierPills achievement={achievement} />}
                {achievement.earnedDate && (
                  <p className='achievement-modal__earned-date'>Earned on {formatEarnedDate(achievement.earnedDate)}</p>
                )}
              </>
            )}

            {/* Description shown for all states */}
            {achievement.description && <p className='achievement-modal__description'>{achievement.description}</p>}
          </div>

          {/* Footer */}
          <Modal.Footer className='achievement-modal__footer'>
            {canNavigateToSettings ? (
              <Button
                data-testid='achievement-detail-claim'
                variant='action'
                size='sm'
                fullWidth
                onClick={() => {
                  onClose()
                  onGoToSettings(nextRequirementTarget)
                }}
              >
                {buttonLabel}
              </Button>
            ) : (
              <Button data-testid='achievement-detail-close' variant='action' size='sm' fullWidth onClick={onClose}>
                {buttonLabel}
              </Button>
            )}
          </Modal.Footer>
        </div>
      </Modal.Content>
    </Modal>
  )
}
