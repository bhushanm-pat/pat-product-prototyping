import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m as MotionEl, useReducedMotion } from 'motion/react'

import type { BrandId } from '@/app/brands'
import type { AchievementEvaluation, AchievementId } from '@/shared/gamification/achievements'
import { useAchievementActions } from '@/app/stores/features/prototypes/useAchievementStore'
import { Button } from '@/app/components/ui'
import { Modal } from '@/app/components/ui/Modal/Modal'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import {
  AchievementFeaturedBadge,
  AchievementPanel,
  AchievementUnlockNotice,
  CompactAchievementItem,
} from '@/app/components/achievements/AchievementPreview.parts'
import { achievementSortRank, shouldShowInPanel } from '@/app/components/achievements/achievementPresentation'
import { useAchievementSummary } from '@/app/components/achievements/useAchievementSummary'

interface AchievementPreviewProps {
  brandId: BrandId
}

function getRecentNotice(
  recentUnlocks: readonly AchievementId[],
  evaluations: readonly AchievementEvaluation[],
): AchievementEvaluation | undefined {
  for (const id of recentUnlocks) {
    const match = evaluations.find((evaluation) => evaluation.definition.id === id)
    if (match !== undefined) return match
  }
  return undefined
}

/**
 * Compact player-facing achievement summary for brand profile surfaces.
 */
export function AchievementPreview({ brandId }: AchievementPreviewProps) {
  const prefersReducedMotion = useReducedMotion()
  const sectionRef = useRef<HTMLElement | null>(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const { effectiveEvaluations, facts, isSupported, progressRecords, rawEvaluations, totalCount, unlockedCount } =
    useAchievementSummary(brandId)
  const { recentUnlocks } = progressRecords
  const { syncEvaluations, clearRecentUnlocks, markSeen } = useAchievementActions()
  const { clearTimeouts: clearRecentUnlockTimer, scheduleTimeout: scheduleRecentUnlockTimer } = useTimeoutRegistry()

  useEffect(() => {
    if (!isSupported) return
    syncEvaluations(brandId, rawEvaluations)
  }, [brandId, isSupported, rawEvaluations, syncEvaluations])

  useEffect(() => {
    clearRecentUnlockTimer()
    if (recentUnlocks.length === 0) return
    scheduleRecentUnlockTimer(() => {
      clearRecentUnlocks(brandId)
    }, 3200)
    return clearRecentUnlockTimer
  }, [brandId, clearRecentUnlocks, recentUnlocks.length, clearRecentUnlockTimer, scheduleRecentUnlockTimer])

  useEffect(() => {
    if (!isPanelOpen) return
    sectionRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'center',
    })
  }, [isPanelOpen, prefersReducedMotion])

  if (!isSupported) return null

  const sortedEvaluations = [...effectiveEvaluations].sort((a, b) => {
    const rankDelta = achievementSortRank(a) - achievementSortRank(b)
    if (rankDelta !== 0) return rankDelta
    return b.progress - a.progress
  })
  const featured = sortedEvaluations.slice(0, 2)
  const showcaseEvaluation = sortedEvaluations[0]
  const panelEvaluations = sortedEvaluations.filter((evaluation) =>
    shouldShowInPanel(evaluation, showcaseEvaluation?.definition.id),
  )
  const firstAchievementId = effectiveEvaluations[0]?.definition.id
  const recentNotice = getRecentNotice(recentUnlocks, effectiveEvaluations)

  const handleOpenPanel = () => {
    setIsPanelOpen(true)
    if (firstAchievementId) markSeen(brandId, firstAchievementId)
  }

  return (
    <section
      ref={sectionRef}
      className='achievement-preview'
      data-testid='achievement-preview'
      aria-label='Achievements'
    >
      <AnimatePresence>
        {recentUnlocks.length > 0 && !prefersReducedMotion ? (
          <MotionEl.span
            key='achievement-unlock-sweep'
            className='achievement-preview__unlock-sweep'
            aria-hidden='true'
            initial={{ x: '-115%', opacity: 0 }}
            animate={{ x: '115%', opacity: [0, 0.78, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0, 0, 0.2, 1] }}
          />
        ) : null}
      </AnimatePresence>
      <div className='achievement-preview__header'>
        <div>
          <p className='achievement-preview__eyebrow'>Trophy case</p>
          <h3 className='achievement-preview__title'>Top Badges</h3>
        </div>
        <div className='achievement-preview__header-actions'>
          <span className='achievement-preview__count'>
            {unlockedCount}/{totalCount}
          </span>
          <Button
            data-testid='achievement-panel-toggle'
            type='button'
            size='xs'
            variant='ghost'
            className='achievement-preview__panel-toggle'
            aria-expanded={isPanelOpen}
            aria-controls='achievement-full-panel'
            onClick={handleOpenPanel}
          >
            View all
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {recentNotice !== undefined ? (
          <AchievementUnlockNotice
            key={recentNotice.definition.id}
            recentNotice={recentNotice}
            prefersReducedMotion={prefersReducedMotion}
          />
        ) : null}
      </AnimatePresence>

      {!isPanelOpen ? (
        <MotionEl.div
          className='achievement-preview__list'
          data-count={featured.length}
          initial={prefersReducedMotion ? false : 'hidden'}
          animate='visible'
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: prefersReducedMotion ? 0 : 0.06,
              },
            },
          }}
        >
          {featured.map((evaluation, index) => (
            <CompactAchievementItem
              key={evaluation.definition.id}
              brandId={brandId}
              evaluation={evaluation}
              facts={facts}
              index={index}
              isRecent={recentUnlocks.includes(evaluation.definition.id)}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </MotionEl.div>
      ) : null}
      <Modal
        isOpen={isPanelOpen}
        onClose={() => {
          setIsPanelOpen(false)
        }}
        size='full'
        showCloseButton
        closeButtonClassName='achievement-preview__close'
        closeOnBackdropClick
      >
        <Modal.Content className='achievement-preview__sheet' data-testid='achievement-sheet'>
          <Modal.Header className='achievement-preview__sheet-header'>
            <span>
              <span className='achievement-preview__eyebrow'>Trophy case</span>
              <strong>Badge Collection</strong>
            </span>
            <span className='achievement-preview__count achievement-preview__count--sheet'>
              {unlockedCount} of {totalCount} earned
            </span>
          </Modal.Header>
          {showcaseEvaluation ? (
            <AchievementFeaturedBadge brandId={brandId} evaluation={showcaseEvaluation} facts={facts} />
          ) : null}
          <AchievementPanel
            brandId={brandId}
            evaluations={panelEvaluations}
            facts={facts}
            prefersReducedMotion={prefersReducedMotion}
          />
        </Modal.Content>
      </Modal>
    </section>
  )
}
