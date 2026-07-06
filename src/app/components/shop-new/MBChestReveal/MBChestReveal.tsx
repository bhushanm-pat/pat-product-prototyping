/**
 * MBChestReveal Component
 *
 * MegaBonanza post-purchase random-reward reveal: a wild-west Frontier Chest
 * replaces the shared bonus wheel presentation. The full prize pool is listed
 * before opening — a chest image alone never tells the user what they could
 * win — and the reward model (`WheelReward` + weighted pick) is shared with
 * the wheel so payouts cannot drift between presentations.
 *
 * Flow: contents list + OPEN CHEST → anticipation shake → open burst →
 * won reward + continue. Same props contract as BonusWheel.
 */

import type { WheelReward } from '@/app/types/shopNew'
import { m, AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { pickWeightedWheelReward } from '../wheelRewards'
import './MBChestReveal.css'

const CHEST_CLOSED = '/assets/images/megabonanza/shop/frontier-chest-closed.png'
const CHEST_OPEN = '/assets/images/megabonanza/shop/frontier-chest-open.png'

/** Anticipation shake duration before the lid opens (ms). */
const OPEN_DELAY_MS = 900
/** Pause on the open burst before the result row appears (ms). */
const RESULT_DELAY_MS = 700

export interface MBChestRevealProps {
  rewards: WheelReward[]
  onComplete: (reward: WheelReward) => void
  onClose: () => void
  closeLabel?: string
}

type ChestStage = 'idle' | 'opening' | 'open' | 'done'

/**
 * Renders the MegaBonanza Frontier Chest random-reward reveal overlay.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function MBChestReveal({ rewards, onComplete, onClose, closeLabel = 'Continue' }: MBChestRevealProps) {
  const [stage, setStage] = useState<ChestStage>('idle')
  const [wonReward, setWonReward] = useState<WheelReward | null>(null)
  const { scheduleTimeout } = useTimeoutRegistry()

  // Escape closes only once the reward is delivered (mirrors BonusWheel).
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && stage === 'done') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [stage, onClose])

  const handleOpen = useCallback(() => {
    if (stage !== 'idle') return
    setStage('opening')

    const { reward } = pickWeightedWheelReward(rewards)

    scheduleTimeout(() => {
      setStage('open')
      scheduleTimeout(() => {
        setStage('done')
        setWonReward(reward)
        onComplete(reward)
      }, RESULT_DELAY_MS)
    }, OPEN_DELAY_MS)
  }, [stage, rewards, onComplete, scheduleTimeout])

  const isOpen = stage === 'open' || stage === 'done'

  return (
    <div
      data-testid='mb-chest-reveal-dialog'
      className='mb-chest-overlay'
      role='dialog'
      aria-modal='true'
      aria-label='Frontier Chest random reward'
    >
      <div className='mb-chest'>
        <h3 className='mb-chest__title'>Frontier Chest!</h3>

        <m.div
          className='mb-chest__stage'
          animate={
            stage === 'opening'
              ? { rotate: [0, -3, 3, -3, 3, -2, 2, 0], scale: [1, 1.02, 1.02, 1.04, 1.04, 1.05, 1.05, 1.06] }
              : isOpen
                ? { rotate: 0, scale: 1.08 }
                : { rotate: 0, scale: 1 }
          }
          transition={
            stage === 'opening'
              ? { duration: OPEN_DELAY_MS / 1000, ease: 'easeInOut' }
              : { type: 'spring', stiffness: 260, damping: 18 }
          }
        >
          <img
            className='mb-chest__img'
            src={isOpen ? CHEST_OPEN : CHEST_CLOSED}
            alt=''
            aria-hidden='true'
            draggable={false}
          />
        </m.div>

        <AnimatePresence mode='wait'>
          {stage === 'idle' || stage === 'opening' ? (
            <m.div key='contents' className='mb-chest__intro' initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className='mb-chest__pool-title'>One of these is inside:</p>
              <ul className='mb-chest__pool' data-testid='mb-chest-contents'>
                {rewards.map((reward) => (
                  <li key={reward.label} className='mb-chest__pool-item'>
                    {reward.label}
                  </li>
                ))}
              </ul>
              <m.button
                data-testid='mb-chest-open'
                className='mb-chest__open'
                whileTap={{ scale: 0.95 }}
                onClick={handleOpen}
                disabled={stage === 'opening'}
              >
                {stage === 'opening' ? 'Opening...' : 'OPEN CHEST'}
              </m.button>
            </m.div>
          ) : (
            wonReward && (
              <m.div
                key='result'
                className='mb-chest__result'
                initial={{ opacity: 0, y: 16, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <div className='mb-chest__won-label'>You won!</div>
                <div className='mb-chest__won-value'>{wonReward.label}</div>
                <m.button
                  data-testid='mb-chest-continue'
                  className='mb-chest__close'
                  whileTap={{ scale: 0.95 }}
                  onClick={onClose}
                >
                  {closeLabel}
                </m.button>
              </m.div>
            )
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
