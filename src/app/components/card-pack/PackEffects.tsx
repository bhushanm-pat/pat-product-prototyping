/**
 * Pack Effects
 *
 * Pack-opening animation sub-components: body, seam, dust, sparks,
 * cracks, tear, flash, light spill, and confetti.
 */

import { m } from 'motion/react'
import { useMemo, type CSSProperties } from 'react'
import { crystalShatterDustImage, crystalShatterSparkleImage } from './cardImages'
import type { PackPhase, ConfettiData } from './cardPackTypes'
import {
  SEAM_CRACKS,
  SHAKE_KEYFRAMES,
  TEAR_BODY_CLIP,
  TEAR_FLAP_CLIP,
  createArrivalDustParticles,
  createConfettiMotion,
  createEdgeSparkParticles,
  createTearDebrisParticles,
} from './packEffectsModel'

/* ═══════════════════════════════════════════════════
   PACK BODY
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Pack Body mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function PackBody({ phase, packImage }: { phase: PackPhase; packImage: string }) {
  const isShaking = phase === 'anticipation'
  const isVisible = phase === 'arrival' || phase === 'anticipation'

  if (!isVisible) return null

  return (
    <m.div
      className='pf-card-pack__pack-body'
      initial={{ y: -180, scaleX: 0.5, scaleY: 0.5, opacity: 0 }}
      animate={{
        y: 0,
        scaleX: [0.5, 1, 1.06, 0.98, 1],
        scaleY: [0.5, 1, 0.94, 1.02, 1],
        opacity: 1,
      }}
      transition={{
        y: { duration: 0.6, ease: [0.16, 0.84, 0.32, 1] },
        scaleX: { duration: 0.75, times: [0, 0.7, 0.82, 0.92, 1], ease: 'easeOut' },
        scaleY: { duration: 0.75, times: [0, 0.7, 0.82, 0.92, 1], ease: 'easeOut' },
        opacity: { duration: 0.35 },
      }}
    >
      <m.div
        animate={
          isShaking
            ? {
                x: SHAKE_KEYFRAMES.x,
                y: SHAKE_KEYFRAMES.y,
                rotate: SHAKE_KEYFRAMES.rot,
                scaleX: SHAKE_KEYFRAMES.sx,
              }
            : {}
        }
        transition={isShaking ? { duration: 1.0, ease: 'linear' } : {}}
      >
        <img src={packImage} alt='' aria-hidden='true' className='pf-card-pack__pack-image' />
      </m.div>
    </m.div>
  )
}

/* ═══════════════════════════════════════════════════
   SEAM LIGHT
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Seam Light mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function SeamLight({ phase }: { phase: PackPhase }) {
  if (phase !== 'anticipation') return null

  return (
    <m.div
      className='pf-card-pack__seam'
      initial={{ opacity: 0, scaleX: 0.2 }}
      animate={{ opacity: [0, 0.4, 0.7, 1], scaleX: [0.2, 0.5, 0.8, 1.2] }}
      transition={{ duration: 1.0, times: [0, 0.3, 0.7, 1] as const, ease: 'easeIn' }}
    />
  )
}

/* ═══════════════════════════════════════════════════
   ARRIVAL DUST
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Arrival Dust mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function ArrivalDust() {
  const particles = useMemo(createArrivalDustParticles, [])

  return (
    <div className='pf-card-pack__arrival-dust-container'>
      {particles.map((p) => (
        <m.img
          key={p.id}
          src={crystalShatterDustImage}
          alt=''
          aria-hidden='true'
          className='pf-card-pack__arrival-dust'
          style={{ '--dust-size': `${String(p.size)}px` } as CSSProperties}
          initial={{ x: 0, y: 0, opacity: 0.7, scale: 1 }}
          animate={{
            x: p.endX,
            y: p.endY,
            opacity: [0.7, 0.4, 0],
            scale: [1, 0.5, 0.1],
          }}
          transition={{
            duration: 0.35,
            delay: p.transitionDelay,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   EDGE SPARKS
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Edge Sparks mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function EdgeSparks() {
  const sparks = useMemo(createEdgeSparkParticles, [])

  return (
    <div className='pf-card-pack__edge-spark-container'>
      {sparks.map((s) => (
        <m.img
          key={s.id}
          src={crystalShatterSparkleImage}
          alt=''
          aria-hidden='true'
          className='pf-card-pack__edge-spark'
          style={{ '--spark-size': `${String(s.size)}px` } as CSSProperties}
          initial={{ x: s.startX, y: s.startY, opacity: 0, scale: 0 }}
          animate={{
            x: s.endX,
            y: s.endY,
            opacity: [0, 0.9, 0],
            scale: [0, 1.2, 0.2],
          }}
          transition={{
            duration: 0.3,
            delay: s.delay,
            times: [0, 0.3, 1] as const,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   SEAM CRACKS
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Seam Cracks mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function SeamCracks() {
  return (
    <div className='pf-card-pack__seam-crack-container'>
      {SEAM_CRACKS.map((c) => (
        <m.div
          key={c.id}
          className='pf-card-pack__seam-crack'
          style={
            {
              insetInlineStart: c.x,
              rotate: `${String(c.rotate)}deg`,
              '--crack-len': `${String(c.len)}px`,
            } as CSSProperties
          }
          initial={{ scaleY: 0, opacity: 0 }}
          animate={{ scaleY: [0, 1], opacity: [0, 0.8, 0.6] }}
          transition={{ duration: 0.25, delay: c.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   PACK TEAR OPEN
   ═══════════════════════════════════════════════════ */

function TearDebris() {
  const particles = useMemo(createTearDebrisParticles, [])

  return (
    <>
      {particles.map((p) => (
        <m.img
          key={p.id}
          src={p.isSparkle ? crystalShatterSparkleImage : crystalShatterDustImage}
          alt=''
          aria-hidden='true'
          className='pf-card-pack__tear-debris'
          style={{ '--debris-size': `${String(p.size)}px` } as CSSProperties}
          initial={{ x: p.x, y: 0, opacity: 1, scale: 1, rotate: 0 }}
          animate={{
            x: p.endX,
            y: p.endY,
            opacity: [1, 0.8, 0],
            scale: [1, 0.6, 0.1],
            rotate: p.rotation,
          }}
          transition={{
            duration: 0.5,
            delay: p.delay,
            times: [0, 0.4, 1] as const,
            ease: 'easeOut',
          }}
        />
      ))}
    </>
  )
}

/**
 * Renders the Pack Tear Open mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function PackTearOpen({ packImage }: { packImage: string }) {
  return (
    <div className='pf-card-pack__tear-container'>
      <m.img
        src={packImage}
        alt=''
        aria-hidden='true'
        className='pf-card-pack__tear-flap'
        style={{ clipPath: TEAR_FLAP_CLIP }}
        initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }}
        animate={{
          x: [0, 15, 40],
          y: [0, -100, -200],
          rotate: [0, -15, -45],
          opacity: [1, 0.85, 0],
          scale: [1, 0.7, 0.3],
        }}
        transition={{
          duration: 0.75,
          times: [0, 0.4, 1] as const,
          ease: [0.2, 0, 0.6, 1] as const,
        }}
      />
      <TearDebris />
      <m.img
        src={packImage}
        alt=''
        aria-hidden='true'
        className='pf-card-pack__tear-body'
        style={{ clipPath: TEAR_BODY_CLIP }}
        initial={{ y: 0, rotateZ: 0, opacity: 1, scale: 1 }}
        animate={{ y: 80, rotateZ: 3, opacity: [1, 0.8, 0], scale: [1, 0.95, 0.8] }}
        transition={{
          duration: 0.65,
          delay: 0.08,
          times: [0, 0.35, 1] as const,
          ease: [0.3, 0, 1, 1] as const,
        }}
      />
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   TEAR-LINE FLASH
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Tear Line Flash mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function TearLineFlash() {
  return (
    <m.div
      className='pf-card-pack__tear-flash'
      initial={{ scaleX: 0.2, scaleY: 1, opacity: 1 }}
      animate={{ scaleX: [0.2, 1.3, 1.6], scaleY: [1, 1.5, 0.3], opacity: [1, 0.85, 0] }}
      transition={{ duration: 0.35, times: [0, 0.3, 1] as const, ease: 'easeOut' }}
    />
  )
}

/* ═══════════════════════════════════════════════════
   LIGHT SPILL
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Light Spill mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function LightSpill() {
  return (
    <m.div
      className='pf-card-pack__light-spill'
      initial={{ scaleY: 0, opacity: 0.9 }}
      animate={{ scaleY: [0, 1, 1], opacity: [0.9, 0.5, 0] }}
      transition={{ duration: 0.55, delay: 0.04, times: [0, 0.3, 1] as const, ease: 'easeOut' }}
    />
  )
}

/* ═══════════════════════════════════════════════════
   GOLDEN CONFETTI
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Golden Confetti mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function GoldenConfetti({ confetti }: { confetti: ConfettiData[] }) {
  const confettiMotion = useMemo(() => confetti.map((particle) => createConfettiMotion(particle)), [confetti])

  return (
    <div className='pf-card-pack__confetti-container'>
      {confettiMotion.map((c) => {
        return (
          <m.img
            key={c.id}
            src={crystalShatterDustImage}
            alt=''
            aria-hidden='true'
            className='pf-card-pack__confetti-piece'
            style={{ '--confetti-size': `${String(c.size)}px` } as CSSProperties}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
            animate={{
              x: c.endX,
              y: c.endY,
              opacity: [1, 0.7, 0],
              scale: [1, 0.5, 0.15],
              rotate: c.rotation,
            }}
            transition={{
              duration: c.duration,
              delay: c.delay,
              ease: 'easeOut',
            }}
          />
        )
      })}
    </div>
  )
}
