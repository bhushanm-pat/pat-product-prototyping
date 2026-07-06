/**
 * FinaleCeremony
 *
 * Decorative once-per-season moment played after the album completion claim.
 * Purely presentational and interruption-safe by design: the rewards are
 * already credited before this mounts (credit-then-celebrate), the layer
 * never intercepts input (`pointer-events: none`), and it settles itself
 * after a bounded run. Renders a single static golden frame under
 * `prefers-reduced-motion`.
 */

import { m } from 'motion/react'
import { useEffect } from 'react'
import { useFireworkActions } from '@/app/stores/features/useFireworkStore'
import type { AlbumReward } from '@/app/stores/albums/albumTypes'
import { formatCompact } from '@/app/utils/formatUtils'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'

const SETTLE_MS = 2400

interface FinaleCeremonyProps {
  rewards: AlbumReward[]
  /** Called when the ceremony has settled and should unmount. */
  onDone: () => void
}

/** Renders the album-completion claim ceremony over the journal. */
export function FinaleCeremony({ rewards, onDone }: FinaleCeremonyProps) {
  const { trigger: triggerFirework } = useFireworkActions()
  const { clearTimeouts: clearSettleTimer, scheduleTimeout: scheduleSettleTimer } = useTimeoutRegistry()

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduced) triggerFirework({ burstCount: 6, spreadWidth: 360 })
    clearSettleTimer()
    scheduleSettleTimer(onDone, SETTLE_MS)
    return () => {
      clearSettleTimer()
    }
  }, [triggerFirework, onDone, clearSettleTimer, scheduleSettleTimer])

  return (
    <m.div
      className='finale-ceremony'
      data-testid='album-finale-ceremony'
      aria-hidden='true'
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <m.p
        className='finale-ceremony__title'
        initial={{ opacity: 0, y: 16, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 22, delay: 0.1 }}
      >
        Season complete!
      </m.p>
      <div className='finale-ceremony__rewards'>
        {rewards.map((reward, i) => (
          <m.span
            key={reward.type}
            className='finale-ceremony__reward'
            initial={{ opacity: 0, y: 18, scale: 0.85 }}
            animate={{ opacity: [0, 1, 1, 0.9], y: [18, 0, 0, -26], scale: [0.85, 1, 1, 0.9] }}
            transition={{ duration: 1.6, delay: 0.3 + i * 0.18, times: [0, 0.25, 0.7, 1] }}
          >
            <img src={reward.icon} alt='' draggable={false} />
            {formatCompact(reward.amount)} {reward.label}
          </m.span>
        ))}
      </div>
    </m.div>
  )
}
