/**
 * FireworkOverlay Component
 *
 * Renders multiple firework celebration animations that display within the PlayFame
 * phone mock container via portal. Supports both CSS box-shadow particles and
 * image-based particles.
 *
 * Features:
 * - Configurable number of bursts and particles
 * - Two particle types: dots (box-shadow) and images
 * - Customizable spread, duration, and gravity
 * - Auto-dismisses after animation completes
 * - Renders via portal to stay within phone mock bounds
 * - Supports retriggering with fresh particles each time
 */

import { createPortal } from 'react-dom'
import { useEffect, useMemo } from 'react'
import { usePortalTarget } from '@/app/providers'
import { useFireworkActions, useFireworkActiveConfig, useFireworkData } from '@/app/stores/features/useFireworkStore'
import './firework.css'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { sx } from '@/shared/utils/sx'
import {
  createFireworkBurstsForTrigger,
  createInitialFireworkShadow,
  getFireworkTotalDuration,
  particlesToBoxShadow,
} from './fireworkOverlayModel'

/**
 * Renders the Firework Overlay mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function FireworkOverlay() {
  const portalTarget = usePortalTarget()
  const { isActive, triggerCount } = useFireworkData()
  const config = useFireworkActiveConfig()
  const { dismiss } = useFireworkActions()
  const { clearTimeouts: clearDismissTimer, scheduleTimeout: scheduleDismissTimer } = useTimeoutRegistry()

  // Generate firework bursts (regenerated on each trigger via triggerCount)
  const bursts = useMemo(
    () =>
      isActive
        ? createFireworkBurstsForTrigger(
            triggerCount,
            config.burstCount,
            config.particlesPerBurst,
            config.spreadWidth,
            config.spreadHeight,
            config.particleImages.length,
          )
        : [],
    [
      isActive,
      triggerCount,
      config.burstCount,
      config.particlesPerBurst,
      config.spreadWidth,
      config.spreadHeight,
      config.particleImages.length,
    ],
  )

  // Calculate total animation duration based on config
  const totalDuration = useMemo(() => {
    return getFireworkTotalDuration(config.burstCount, config.duration)
  }, [config.burstCount, config.duration])

  // Auto-dismiss after animation completes
  useEffect(() => {
    clearDismissTimer()
    if (isActive) {
      scheduleDismissTimer(() => {
        dismiss()
      }, totalDuration)
    }

    return () => {
      clearDismissTimer()
    }
  }, [isActive, triggerCount, dismiss, totalDuration, clearDismissTimer, scheduleDismissTimer])

  if (!isActive) {
    return null
  }

  const initialShadow = createInitialFireworkShadow(config.particlesPerBurst)

  const content = (
    <div className='firework-overlay' key={triggerCount}>
      {bursts.map((burst) => (
        <div
          key={burst.id}
          className='firework-burst'
          style={sx({
            position: 'absolute',
            left: `${String(burst.posX)}%`,
            top: `${String(burst.posY)}%`,
          })}
        >
          {config.particleType === 'dots' ? (
            <>
              {/* Dot particles using box-shadow */}
              <div
                className='firework-layer firework-before'
                style={
                  {
                    '--initial-shadow': initialShadow,
                    '--final-shadow': particlesToBoxShadow(burst.particlesBefore),
                    '--duration': `${String(config.duration)}s`,
                    '--gravity-distance': `${String(config.gravityDistance)}px`,
                    animationDelay: `${String(burst.delay)}s`,
                  } as React.CSSProperties
                }
              />
              <div
                className='firework-layer firework-after'
                style={
                  {
                    '--initial-shadow': initialShadow,
                    '--final-shadow': particlesToBoxShadow(burst.particlesAfter),
                    '--duration': `${String(config.duration * 1.25)}s`,
                    '--gravity-distance': `${String(config.gravityDistance)}px`,
                    animationDelay: `${String(burst.delay + 0.25)}s`,
                  } as React.CSSProperties
                }
              />
            </>
          ) : (
            <>
              {/* Image particles */}
              {burst.imageParticles.map((particle) => (
                <div
                  key={particle.id}
                  className='firework-image-particle'
                  style={
                    {
                      '--particle-x': `${String(particle.x)}px`,
                      '--particle-y': `${String(particle.y)}px`,
                      '--particle-rotation': `${String(particle.rotation)}deg`,
                      '--particle-scale': String(particle.scale),
                      '--duration': `${String(config.duration)}s`,
                      '--gravity-distance': `${String(config.gravityDistance)}px`,
                      animationDelay: `${String(burst.delay + particle.delay)}s`,
                      backgroundImage: `url(${config.particleImages[particle.imageIndex] ?? ''})`,
                    } as React.CSSProperties
                  }
                />
              ))}
            </>
          )}
        </div>
      ))}
    </div>
  )

  return createPortal(content, portalTarget)
}
