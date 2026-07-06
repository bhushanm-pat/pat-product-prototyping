import type { CSSProperties } from 'react'
import { Award, Boxes, CalendarCheck2, Gauge, Lock, Shield, Sparkles, Star } from 'lucide-react'
import { m as MotionEl } from 'motion/react'

import type { BrandId } from '@/app/brands'
import { displayProgressLabel, getBadgeSrc } from '@/app/components/achievements/achievementPresentation'
import type { AchievementEvaluation, AchievementFacts, AchievementReward } from '@/shared/gamification/achievements'

type ReducedMotionPreference = boolean | null

function statusLabel(evaluation: AchievementEvaluation): string {
  if (evaluation.state === 'unlocked') return 'Earned'
  if (evaluation.state === 'in_progress') return 'In progress'
  return 'Locked'
}

function showcaseLabel(evaluation: AchievementEvaluation): string {
  if (evaluation.state === 'unlocked') return 'Top badge'
  if (evaluation.state === 'in_progress') return 'Almost there'
  return 'Hidden badge'
}

function compactRewardLabel(reward: AchievementReward): string {
  return reward.label.replace(/\s+/g, ' ').trim()
}

function familyIcon(family: AchievementEvaluation['definition']['family'], state: AchievementEvaluation['state']) {
  if (state === 'unlocked') return <Award size={17} />
  if (family === 'collections') return <Boxes size={17} />
  if (family === 'cosmetics') return <Sparkles size={17} />
  if (family === 'events') return <Shield size={17} />
  if (family === 'habits') return <CalendarCheck2 size={17} />
  if (family === 'session') return <Gauge size={17} />
  return state === 'in_progress' ? <Star size={17} /> : <Lock size={16} />
}

const UNLOCK_BURST_PARTICLES = [
  { x: -22, y: -18, rotate: -28, delay: 0.02 },
  { x: -12, y: -28, rotate: 16, delay: 0 },
  { x: 8, y: -30, rotate: -12, delay: 0.04 },
  { x: 24, y: -16, rotate: 32, delay: 0.07 },
  { x: 24, y: 10, rotate: -22, delay: 0.1 },
  { x: 5, y: 24, rotate: 24, delay: 0.12 },
  { x: -18, y: 18, rotate: 10, delay: 0.09 },
  { x: -27, y: 2, rotate: -36, delay: 0.05 },
] as const

interface AchievementPanelProps {
  brandId: BrandId
  evaluations: AchievementEvaluation[]
  facts: AchievementFacts
  prefersReducedMotion: ReducedMotionPreference
}

interface AchievementFeaturedBadgeProps {
  brandId: BrandId
  evaluation: AchievementEvaluation
  facts: AchievementFacts
}

interface AchievementUnlockNoticeProps {
  recentNotice: AchievementEvaluation
  prefersReducedMotion: ReducedMotionPreference
}

interface CompactAchievementItemProps {
  brandId: BrandId
  evaluation: AchievementEvaluation
  facts: AchievementFacts
  index: number
  isRecent: boolean
  prefersReducedMotion: ReducedMotionPreference
}

/**
 * Renders the featured badge inside the full achievement sheet.
 */
export function AchievementFeaturedBadge({ brandId, evaluation, facts }: AchievementFeaturedBadgeProps) {
  const badgeSrc = getBadgeSrc(brandId, evaluation.definition.id)

  return (
    <div
      className='achievement-preview__featured-badge'
      data-tone={evaluation.definition.tone}
      data-visual={evaluation.definition.visualStyle}
      data-state={evaluation.state}
    >
      <span className='achievement-preview__featured-medal' aria-hidden='true'>
        {badgeSrc ? (
          <img
            className='achievement-preview__badge-art'
            data-testid='achievement-badge-art'
            src={badgeSrc}
            alt=''
            draggable={false}
          />
        ) : (
          familyIcon(evaluation.definition.family, evaluation.state)
        )}
      </span>
      <span className='achievement-preview__featured-copy'>
        <span className='achievement-preview__featured-kicker'>{statusLabel(evaluation)} badge</span>
        <strong>{evaluation.definition.title}</strong>
        <span>{displayProgressLabel(brandId, facts, evaluation)}</span>
      </span>
      <span className='achievement-preview__featured-pill'>{showcaseLabel(evaluation)}</span>
    </div>
  )
}

/**
 * Renders the rows in the full achievement sheet.
 */
export function AchievementPanel({ brandId, evaluations, facts, prefersReducedMotion }: AchievementPanelProps) {
  return (
    <MotionEl.div
      className='achievement-preview__panel'
      data-testid='achievement-full-panel'
      initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReducedMotion ? 0.08 : 0.18, ease: 'easeOut' }}
    >
      <div className='achievement-preview__panel-list' role='list' aria-label='All achievements'>
        {evaluations.map((evaluation) => {
          const badgeSrc = getBadgeSrc(brandId, evaluation.definition.id)
          return (
            <div
              key={evaluation.definition.id}
              className='achievement-preview__panel-row'
              data-testid={`achievement-panel-row-${evaluation.definition.id}`}
              data-tone={evaluation.definition.tone}
              data-visual={evaluation.definition.visualStyle}
              data-state={evaluation.state}
              role='listitem'
            >
              {badgeSrc ? (
                <span className='achievement-preview__badge-shell' aria-hidden='true'>
                  <img
                    className='achievement-preview__badge-art'
                    data-testid='achievement-badge-art'
                    src={badgeSrc}
                    alt=''
                    draggable={false}
                  />
                </span>
              ) : (
                <span className='achievement-preview__panel-icon' aria-hidden='true'>
                  {familyIcon(evaluation.definition.family, evaluation.state)}
                </span>
              )}
              <span className='achievement-preview__panel-copy'>
                <span className='achievement-preview__panel-name'>{evaluation.definition.title}</span>
                <span className='achievement-preview__panel-meta'>
                  {displayProgressLabel(brandId, facts, evaluation)}
                </span>
              </span>
              <span className='achievement-preview__panel-state'>{statusLabel(evaluation)}</span>
            </div>
          )
        })}
      </div>
    </MotionEl.div>
  )
}

/**
 * Renders the recent achievement unlock notice.
 */
export function AchievementUnlockNotice({ recentNotice, prefersReducedMotion }: AchievementUnlockNoticeProps) {
  return (
    <MotionEl.div
      className='achievement-preview__unlock-notice'
      data-testid='achievement-unlock-notice'
      data-tone={recentNotice.definition.tone}
      data-visual={recentNotice.definition.visualStyle}
      aria-live='polite'
      initial={prefersReducedMotion ? false : { opacity: 0, y: -8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
      transition={prefersReducedMotion ? { duration: 0.08 } : { type: 'spring', stiffness: 280, damping: 22 }}
    >
      <span className='achievement-preview__unlock-icon' aria-hidden='true'>
        {familyIcon(recentNotice.definition.family, 'unlocked')}
      </span>
      {!prefersReducedMotion ? (
        <span className='achievement-preview__unlock-burst' aria-hidden='true'>
          {UNLOCK_BURST_PARTICLES.map((particle, index) => (
            <MotionEl.span
              key={`${recentNotice.definition.id}-${String(index)}`}
              className='achievement-preview__unlock-particle'
              initial={{ opacity: 0, scale: 0.38, x: 0, y: 0, rotate: particle.rotate }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0.42, 1, 0.68],
                x: particle.x,
                y: particle.y,
                rotate: particle.rotate + 42,
              }}
              transition={{ duration: 0.68, delay: particle.delay, ease: [0, 0, 0.2, 1] }}
            />
          ))}
        </span>
      ) : null}
      <span className='achievement-preview__unlock-copy'>
        <span className='achievement-preview__unlock-label'>Achievement unlocked</span>
        <strong>{recentNotice.definition.title}</strong>
        <span>{compactRewardLabel(recentNotice.definition.reward)}</span>
      </span>
    </MotionEl.div>
  )
}

/**
 * Renders one compact badge in the collapsed profile preview.
 */
export function CompactAchievementItem({
  brandId,
  evaluation,
  facts,
  index,
  isRecent,
  prefersReducedMotion,
}: CompactAchievementItemProps) {
  const isUnlocked = evaluation.state === 'unlocked'
  const badgeSrc = getBadgeSrc(brandId, evaluation.definition.id)
  const achievementProgressStyle = {
    '--achievement-progress': `${String(Math.round(evaluation.progress * 100))}%`,
  } as CSSProperties

  return (
    <MotionEl.div
      className='achievement-preview__item'
      data-testid={`achievement-preview-item-${evaluation.definition.id}`}
      data-tone={evaluation.definition.tone}
      data-visual={evaluation.definition.visualStyle}
      data-state={evaluation.state}
      data-recent={isRecent ? 'true' : 'false'}
      style={achievementProgressStyle}
      variants={{
        hidden: { opacity: 0, y: 10, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: prefersReducedMotion
            ? { duration: 0.12 }
            : { type: 'spring', stiffness: 260, damping: 20, mass: 0.8 },
        },
      }}
    >
      <span className='achievement-preview__item-aura' aria-hidden='true' />
      <span className='achievement-preview__item-top'>
        {badgeSrc ? (
          <span className='achievement-preview__badge-shell' aria-hidden='true'>
            <img
              className='achievement-preview__badge-art'
              data-testid='achievement-badge-art'
              src={badgeSrc}
              alt=''
              draggable={false}
            />
          </span>
        ) : (
          <span className='achievement-preview__icon' aria-hidden='true'>
            {isUnlocked ? <Award size={18} /> : evaluation.value > 0 ? <Star size={18} /> : <Lock size={17} />}
          </span>
        )}
        <span className='achievement-preview__item-status'>
          {index === 0 ? showcaseLabel(evaluation) : statusLabel(evaluation)}
        </span>
      </span>
      <span className='achievement-preview__copy'>
        <span className='achievement-preview__name'>{evaluation.definition.title}</span>
        <span className='achievement-preview__meta'>
          <span className='achievement-preview__progress'>{displayProgressLabel(brandId, facts, evaluation)}</span>
        </span>
      </span>
      <span className='achievement-preview__track' aria-hidden='true'>
        <MotionEl.span
          className='achievement-preview__fill'
          initial={false}
          animate={{ scaleX: evaluation.progress }}
          transition={{ duration: prefersReducedMotion ? 0.08 : 0.18, ease: 'linear' }}
        />
      </span>
    </MotionEl.div>
  )
}
