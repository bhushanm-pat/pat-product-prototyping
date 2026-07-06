/**
 * BonusWheel Component
 *
 * Spinning reward wheel overlay shown after purchase for offers with hasWheel=true.
 * User taps SPIN → wheel rotates with deceleration → lands on segment → reveals reward.
 */

import type { WheelReward } from '@/app/types/shopNew'
import { m, AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { pickWeightedWheelReward } from '../wheelRewards'
import './BonusWheel.css'

export interface BonusWheelProps {
  rewards: WheelReward[]
  onComplete: (reward: WheelReward) => void
  onClose: () => void
  closeLabel?: string
}

/**
 * Renders the post-purchase prize wheel mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function BonusWheel({ rewards, onComplete, onClose, closeLabel = 'Continue' }: BonusWheelProps) {
  const [isSpinning, setIsSpinning] = useState(false)
  const [hasSpun, setHasSpun] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [wonReward, setWonReward] = useState<WheelReward | null>(null)
  const { scheduleTimeout } = useTimeoutRegistry()

  const segmentAngle = 360 / rewards.length

  // Build conic-gradient for proper pie slices
  const conicGradient = useMemo(() => {
    const stops = rewards.flatMap((reward, i) => {
      const startDeg = i * segmentAngle
      const endDeg = (i + 1) * segmentAngle
      return [`${reward.color} ${String(startDeg)}deg`, `${reward.color} ${String(endDeg)}deg`]
    })
    return `conic-gradient(from 0deg, ${stops.join(', ')})`
  }, [rewards, segmentAngle])

  // Escape key to close (only after spin complete)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && hasSpun) onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [hasSpun, onClose])

  const handleSpin = useCallback(() => {
    if (isSpinning || hasSpun) return
    setIsSpinning(true)

    const { reward, index } = pickWeightedWheelReward(rewards)
    // Target angle: 5 full rotations + offset to land on winning segment center
    const targetSegmentAngle = index * segmentAngle + segmentAngle / 2
    const totalRotation = 360 * 5 + (360 - targetSegmentAngle)

    setRotation(totalRotation)

    scheduleTimeout(() => {
      setIsSpinning(false)
      setHasSpun(true)
      setWonReward(reward)
      onComplete(reward)
    }, 4000)
  }, [isSpinning, hasSpun, rewards, segmentAngle, onComplete, scheduleTimeout])

  return (
    <div
      data-testid='bonus-wheel-dialog'
      className='sn-wheel-overlay'
      role='dialog'
      aria-modal='true'
      aria-label='Prize Wheel'
    >
      <div className='sn-wheel-container'>
        <h3 className='sn-wheel__title'>Prize Wheel!</h3>

        {/* Wheel */}
        <div className='sn-wheel__frame'>
          <div className='sn-wheel__pointer' aria-hidden='true' />
          <m.div
            className='sn-wheel__disc'
            animate={{ rotate: rotation }}
            transition={{
              duration: 4,
              ease: [0.2, 0.8, 0.2, 1],
            }}
            style={{ background: conicGradient }}
          >
            {rewards.map((reward, i) => {
              const labelAngle = i * segmentAngle + segmentAngle / 2
              const labelRadius = 75
              const rad = (labelAngle - 90) * (Math.PI / 180)
              const x = Math.cos(rad) * labelRadius
              const y = Math.sin(rad) * labelRadius
              return (
                <span
                  key={reward.label}
                  className='sn-wheel__segment-label'
                  style={{
                    transform: `translate(${String(x)}px, ${String(y)}px) rotate(${String(labelAngle)}deg)`,
                  }}
                >
                  {reward.label}
                </span>
              )
            })}
          </m.div>
        </div>

        {/* Spin button or result */}
        <AnimatePresence mode='wait'>
          {!hasSpun ? (
            <m.button
              data-testid='bonus-wheel-spin'
              key='spin'
              className='sn-wheel__spin'
              whileTap={{ scale: 0.95 }}
              onClick={handleSpin}
              disabled={isSpinning}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {isSpinning ? 'Spinning...' : 'SPIN'}
            </m.button>
          ) : (
            wonReward && (
              <m.div
                key='result'
                className='sn-wheel__result'
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <div className='sn-wheel__won-label'>You won!</div>
                <div className='sn-wheel__won-value'>{wonReward.label}</div>
                <m.button
                  data-testid='bonus-wheel-continue'
                  className='sn-wheel__close'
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
