/**
 * CardPackToast
 *
 * Slide-down toast notification for pending card packs.
 * Shows pack image, name, remaining count, and action buttons.
 * Auto-dismisses after 8 seconds if no interaction.
 *
 * @module CardPackToast
 */

import { useEffect } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { Button } from '@/app/components/ui/Button'
import { getPackDefinition, useCardPackActions, useCardPackData } from '@/app/stores/cards/useCardPackStore'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import './CardPackDialog.css'

const AUTO_DISMISS_MS = 8000

/**
 * Renders the Card Pack Toast mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CardPackToast() {
  const { showToast, queue } = useCardPackData()
  const { openNextPack, dismissToast } = useCardPackActions()
  const { clearTimeouts: clearAutoDismissTimer, scheduleTimeout: scheduleAutoDismissTimer } = useTimeoutRegistry()

  const nextPack = queue.length > 0 ? queue[0] : null
  const packDef = nextPack ? getPackDefinition(nextPack.packType) : null
  const remaining = queue.length > 1 ? queue.length - 1 : 0

  useEffect(() => {
    clearAutoDismissTimer()
    if (!showToast) return
    scheduleAutoDismissTimer(dismissToast, AUTO_DISMISS_MS)
    return () => {
      clearAutoDismissTimer()
    }
  }, [showToast, dismissToast, clearAutoDismissTimer, scheduleAutoDismissTimer])

  const handleOpen = () => {
    clearAutoDismissTimer()
    openNextPack()
  }

  return (
    <AnimatePresence>
      {showToast && nextPack && packDef && (
        <m.div
          key='card-pack-toast'
          className='card-pack-toast'
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        >
          <img src={packDef.image} alt='' className='card-pack-toast__img' draggable={false} />

          <div className='card-pack-toast__text'>
            <span className='card-pack-toast__title'>New {packDef.displayName}!</span>
            {remaining > 0 && <span className='card-pack-toast__extra'>+{remaining} more</span>}
          </div>

          <Button data-testid='card-pack-toast-open' variant='cta' size='sm' onClick={handleOpen}>
            OPEN NOW
          </Button>
        </m.div>
      )}
    </AnimatePresence>
  )
}
