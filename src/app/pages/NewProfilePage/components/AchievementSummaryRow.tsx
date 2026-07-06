import { CircularProgress } from '@/app/components/game/CircularProgress'
import { useDragScroll } from '@/app/hooks/useDragScroll'
import { Check, Lock } from 'lucide-react'
import { m as MotionEl } from 'motion/react'
import type { AchievementItem } from './profileTypes'

/** Renders the icon for an achievement tile (image, lock, or nothing). */
function AchievementTileIcon({ achievement }: { achievement: AchievementItem }) {
  if (achievement.imageSrc) {
    return <img src={achievement.imageSrc} alt='' aria-hidden='true' className='achievement-tile__image' />
  }
  if (achievement.state === 'locked') {
    return <Lock size={20} aria-hidden='true' />
  }
  return null
}

/**
 * Horizontally scrollable row of achievement tiles with progress rings and tier badges.
 *
 * @param props.title - Section heading text
 * @param props.achievements - List of achievements to display
 * @param props.onSelectAchievement - Callback when an achievement tile is clicked
 */

export function AchievementSummaryRow({
  title,
  achievements,
  onSelectAchievement,
}: {
  title: string
  achievements: ReadonlyArray<AchievementItem>
  onSelectAchievement: (achievementId: string) => void
}) {
  const { ref: dragScrollRef, isDragging } = useDragScroll()

  if (achievements.length === 0) {
    return (
      <section className='new-profile-section-card'>
        <h3 className='new-profile-section-title'>{title}</h3>
        <p className='new-profile-empty-state'>No achievements yet.</p>
      </section>
    )
  }

  return (
    <section data-testid='achievement-summary-section' className='new-profile-section-card'>
      <h3 className='new-profile-section-title'>{title}</h3>
      <div ref={dragScrollRef} className='new-profile-achievement-row'>
        {achievements.map((achievement) => {
          const showRing = achievement.state === 'in_progress' || achievement.state === 'tiered'
          const ringProgress =
            achievement.progressCurrent != null && achievement.progressTarget != null && achievement.progressTarget > 0
              ? (achievement.progressCurrent / achievement.progressTarget) * 100
              : 0

          return (
            <MotionEl.button
              data-testid='achievement-tile'
              key={achievement.id}
              type='button'
              className='achievement-tile'
              onClick={() => {
                if (isDragging) return
                onSelectAchievement(achievement.id)
              }}
              aria-label={`Open ${achievement.title} details`}
              data-state={achievement.state}
            >
              <span className='achievement-tile__ring-wrapper'>
                {showRing && (
                  <CircularProgress
                    size={82}
                    strokeWidth={3}
                    progress={ringProgress}
                    className='achievement-tile__ring'
                  />
                )}
                <span className={`achievement-tile__icon achievement-tile__icon--${achievement.state}`}>
                  <AchievementTileIcon achievement={achievement} />
                </span>
                {achievement.state === 'tiered' && achievement.currentTier != null && (
                  <span className='achievement-tile__tier-badge'>Lvl {String(achievement.currentTier)}</span>
                )}
                {achievement.state === 'completed' && (
                  <span className='achievement-tile__completed-badge'>
                    <Check size={13} aria-hidden='true' />
                  </span>
                )}
              </span>
              <span className='achievement-tile__name'>{achievement.title}</span>
            </MotionEl.button>
          )
        })}
      </div>
    </section>
  )
}

/** Renders tier pill indicators for the achievement detail modal. */
export function AchievementModalTierPills({ achievement }: { achievement: AchievementItem }) {
  const maxTier = achievement.maxTier ?? 1
  const currentTier = achievement.currentTier ?? 0
  const isCompleted = achievement.state === 'completed'

  return (
    <div className='achievement-modal__tier-pills'>
      {Array.from({ length: maxTier }, (_, i) => {
        const tier = i + 1
        let variant: string
        if (isCompleted) {
          variant = 'all-earned'
        } else if (tier < currentTier) {
          variant = 'earned'
        } else if (tier === currentTier) {
          variant = 'current'
        } else {
          variant = 'future'
        }
        return (
          <span key={tier} className={`achievement-modal__tier-pill achievement-modal__tier-pill--${variant}`}>
            Tier {String(tier)}
          </span>
        )
      })}
    </div>
  )
}
