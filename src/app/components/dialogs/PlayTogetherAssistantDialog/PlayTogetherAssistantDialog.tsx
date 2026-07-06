/**
 * PlayTogetherAssistantDialog
 *
 * A modal dialog that helps creators find games with good Play Together
 * coverage. Triggered by clicking the whitelist indicator in the Creator Bar.
 *
 * Features:
 * - Current game coverage display (based on URL - shows game if on /game/:id)
 * - Game search with coverage info
 * - Top picks swimlane (20 best games for Play Together)
 *
 * Uses reveal animations from the animation system, wired to the editor's
 * Animations tab settings.
 *
 * @module dialogs/PlayTogetherAssistantDialog
 */

import { LazyMotion, domAnimation, m } from 'motion/react'
import { useMemo, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import type { AnimationType } from '@/app/animations/revealAnimations'
import { Modal, Text } from '@/app/components/ui'
import { getGameCoverage, type GameCoverageInfo } from '@/app/data/mockPlayTogetherData'
import { useDialogAnimation } from '@/app/hooks/useDialogAnimation'
import { CurrentGameCard } from './CurrentGameCard'
import { GameSearchSection } from './GameSearchSection'
import { TopPicksSwimlane } from './TopPicksSwimlane'
import { logger } from '@/shared/logger'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

export interface PlayTogetherAssistantDialogProps {
  /** Whether the dialog is open */
  isOpen: boolean
  /** Callback when dialog should close */
  onClose: () => void
  /** Animation type to use */
  animationType?: AnimationType
}

/* -----------------------------------------------------------------------------
 * Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Play Together Assistant Dialog mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function PlayTogetherAssistantDialog({
  isOpen,
  onClose,
  animationType = 'none',
}: PlayTogetherAssistantDialogProps) {
  const location = useLocation()
  const animation = useDialogAnimation(animationType)

  // Get current game coverage based on URL
  // Returns null if not on a game page (/game/:id)
  const currentGame = useMemo(() => {
    const match = location.pathname.match(/^\/game\/(.+)$/)
    if (!match) return null
    const gameId = match[1]
    if (!gameId) return null
    return getGameCoverage(gameId)
  }, [location.pathname])

  // Handle game selection from search or swimlane
  const handleSelectGame = useCallback((game: GameCoverageInfo) => {
    // In production, this would navigate to the game or update the current game
    // For the mock, we just log it
    logger.warn('Selected game:', game.title, `(${String(game.coveragePercent)}% coverage)`)
  }, [])

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size='lg'
      showCloseButton={true}
      closeOnBackdropClick={false}
      closeOnEscape={true}
      noBackdrop={true}
    >
      <Modal.Content className='pt-assistant bg-[var(--color-surface-alert)] text-[var(--color-base-50)] rounded-xl'>
        <LazyMotion features={domAnimation}>
          <m.div
            key={`pt-assistant-stagger-${animationType}`}
            variants={animation.containerVariants}
            initial='hidden'
            animate='visible'
            className='flex flex-col gap-4'
          >
            {/* Header */}
            <m.div variants={animation.layer1Variants}>
              <Text as='h2' variant='h2' className='pt-assistant__title'>
                Play Together Assistant
              </Text>
            </m.div>

            {/* Current Game Section */}
            <m.div variants={animation.layer1Variants}>
              <CurrentGameCard game={currentGame} />
            </m.div>

            {/* Search Section */}
            <m.div variants={animation.layer2Variants}>
              <GameSearchSection onSelectGame={handleSelectGame} />
            </m.div>

            {/* Top Picks Swimlane */}
            <m.div variants={animation.layer2Variants}>
              <TopPicksSwimlane limit={20} onSelectGame={handleSelectGame} />
            </m.div>
          </m.div>
        </LazyMotion>
      </Modal.Content>
    </Modal>
  )
}
