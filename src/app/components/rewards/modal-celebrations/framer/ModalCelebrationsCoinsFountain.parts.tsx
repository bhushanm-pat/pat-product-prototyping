import { domAnimation, LazyMotion, m } from 'motion/react'
import { sx } from '@/shared/utils/sx'
import {
  COIN_FOUNTAIN_COLORS,
  COIN_FOUNTAIN_EASINGS,
  type CoinData,
  type ParticleData,
  type PreBurstParticleData,
  type SparkleData,
} from './coinsFountainModel'

interface CoinsFountainStageProps {
  coins: CoinData[]
  duration: number
  originX: number
  originY: number
  particles: ParticleData[]
  preBurstParticles: PreBurstParticleData[]
  sparkles: SparkleData[]
}

/** Renders the animated coin-fountain overlay from precomputed animation data. */
export function CoinsFountainStage({
  coins,
  duration,
  originX,
  originY,
  particles,
  preBurstParticles,
  sparkles,
}: CoinsFountainStageProps) {
  return (
    <LazyMotion features={domAnimation}>
      <div
        style={sx({
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          zIndex: 10000,
        })}
      >
        <AmbientGlow originX={originX} originY={originY} duration={duration} />
        {preBurstParticles.map((particle) => (
          <PreBurstParticle
            key={`preburst-${String(particle.id)}`}
            particle={particle}
            originX={originX}
            originY={originY}
          />
        ))}
        <BurstRing originX={originX} originY={originY} />
        {coins.map((coin) => (
          <CoinElement
            key={`coin-${String(coin.id)}`}
            coin={coin}
            originX={originX}
            originY={originY}
            duration={duration}
          />
        ))}
        {particles.map((particle) => {
          const coin = coins[particle.coinId]
          if (!coin) return null
          return (
            <ParticleElement
              key={`particle-${String(particle.id)}`}
              particle={particle}
              coin={coin}
              originX={originX}
              originY={originY}
              duration={duration}
            />
          )
        })}
        {sparkles.map((sparkle) => (
          <SparkleElement key={`sparkle-${String(sparkle.id)}`} sparkle={sparkle} />
        ))}
      </div>
    </LazyMotion>
  )
}

function CoinElement({
  coin,
  originX,
  originY,
  duration,
}: {
  coin: CoinData
  originX: number
  originY: number
  duration: number
}) {
  const { size, rotationSpeed, delay, apexX, apexY } = coin
  const buttonCenterX = originX - size / 2
  const buttonCenterY = originY - size / 2
  const peakX = apexX - size / 2
  const peakY = apexY - size / 2

  return (
    <m.div
      initial={{ x: buttonCenterX, y: buttonCenterY, opacity: 0, scale: 0.3, rotate: 0 }}
      animate={{
        x: [buttonCenterX, peakX, buttonCenterX],
        y: [buttonCenterY, peakY, buttonCenterY],
        opacity: [0, 1, 1, 1, 0],
        scale: [0.3, 1.2, 1, 0.2],
        rotate: [0, rotationSpeed * 0.8, rotationSpeed * 1.6],
      }}
      transition={{
        duration,
        delay,
        times: [0, 0.35, 1],
        ease: 'easeInOut',
        opacity: {
          duration,
          times: [0, 0.2, 0.7, 0.9, 1],
          ease: 'easeInOut',
        },
        scale: {
          duration,
          times: [0, 0.35, 0.7, 1],
          ease: [0.34, 1.56, 0.64, 1],
        },
        rotate: {
          duration,
          ease: 'linear',
        },
      }}
      style={sx({
        position: 'absolute',
        width: size,
        height: size,
        pointerEvents: 'none',
        transform: 'translateZ(0)',
        willChange: 'transform, opacity',
      })}
    >
      <img
        src='/assets/images/rewards/gold-coins.webp'
        alt='gold coin'
        style={sx({
          width: '100%',
          height: '100%',
          objectFit: 'contain',
        })}
      />
    </m.div>
  )
}

function ParticleElement({
  particle,
  coin,
  originX,
  originY,
  duration,
}: {
  particle: ParticleData
  coin: CoinData
  originX: number
  originY: number
  duration: number
}) {
  const { color, size, offsetAngle, offsetDistance, opacity } = particle
  const { delay, apexX, apexY } = coin
  const offsetRad = (offsetAngle * Math.PI) / 180
  const offsetX = Math.cos(offsetRad) * offsetDistance
  const offsetY = Math.sin(offsetRad) * offsetDistance
  const startX = originX + offsetX
  const startY = originY + offsetY
  const midX = apexX + offsetX * 1.5
  const midY = apexY + offsetY * 1.2

  return (
    <m.div
      initial={{ x: startX, y: startY, opacity: 0, scale: 0 }}
      animate={{
        x: [startX, midX, startX + offsetX * 0.5],
        y: [startY, midY, originY + offsetY * 0.5],
        opacity: [0, opacity, opacity * 0.5, 0],
        scale: [0, 1, 0.3],
      }}
      transition={{
        duration: duration * 0.7,
        delay: delay + 0.05,
        times: [0, 0.3, 1],
        ease: COIN_FOUNTAIN_EASINGS.apexSlow,
      }}
      style={sx({
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: '50%',
        background: `linear-gradient(135deg, ${color}, ${color}dd)`,
        pointerEvents: 'none',
        transform: 'translateZ(0)',
        willChange: 'transform, opacity',
      })}
    />
  )
}

function BurstRing({ originX, originY }: { originX: number; originY: number }) {
  return (
    <m.div
      initial={{ x: originX - 30, y: originY - 30, scale: 0.5, opacity: 0 }}
      animate={{ scale: [0.5, 3], opacity: [0, 0.8, 0] }}
      transition={{
        duration: 0.6,
        delay: 0.12,
        times: [0, 0.3, 1],
        ease: COIN_FOUNTAIN_EASINGS.burstLaunch,
      }}
      style={sx({
        position: 'absolute',
        width: 60,
        height: 60,
        borderRadius: '50%',
        background: `linear-gradient(135deg, ${COIN_FOUNTAIN_COLORS.goldPrimary}, ${COIN_FOUNTAIN_COLORS.goldAccent})`,
        pointerEvents: 'none',
        transform: 'translateZ(0)',
        willChange: 'transform, opacity',
        filter: 'blur(20px)',
      })}
    />
  )
}

function SparkleElement({ sparkle }: { sparkle: SparkleData }) {
  const { x, y, size, rotation } = sparkle

  return (
    <m.div
      initial={{ x: x - size / 2, y: y - size / 2, scale: 0.5, opacity: 0, rotate: rotation }}
      animate={{ scale: [0.5, 1.5, 0], opacity: [0, 1, 1, 0] }}
      transition={{
        duration: 0.3,
        delay: 0.4,
        times: [0, 0.3, 1],
        ease: COIN_FOUNTAIN_EASINGS.sparkleFlash,
      }}
      style={sx({
        position: 'absolute',
        width: size,
        height: size,
        pointerEvents: 'none',
        transform: 'translateZ(0)',
        willChange: 'transform, opacity',
      })}
    >
      <div
        style={sx({
          position: 'absolute',
          width: '100%',
          height: '100%',
          background: COIN_FOUNTAIN_COLORS.whiteSparkle,
          transform: 'rotate(0deg)',
        })}
      />
      <div
        style={sx({
          position: 'absolute',
          width: '100%',
          height: '100%',
          background: COIN_FOUNTAIN_COLORS.whiteSparkle,
          transform: 'rotate(45deg)',
        })}
      />
    </m.div>
  )
}

function AmbientGlow({ originX, originY, duration }: { originX: number; originY: number; duration: number }) {
  return (
    <m.div
      initial={{ x: originX - 100, y: originY - 100, scale: 0.5, opacity: 0 }}
      animate={{
        scale: [0.5, 1.2, 1, 1.1, 1, 1.05, 1],
        opacity: [0, 0.8, 0.4, 0.5, 0.4, 0.45, 0],
      }}
      transition={{
        duration,
        times: [0, 0.05, 0.12, 0.5, 0.7, 0.85, 1],
        ease: COIN_FOUNTAIN_EASINGS.glowPulse,
      }}
      style={sx({
        position: 'absolute',
        width: 200,
        height: 200,
        borderRadius: '50%',
        background: `linear-gradient(135deg, ${COIN_FOUNTAIN_COLORS.goldPrimary}88, ${COIN_FOUNTAIN_COLORS.yellowBright}66)`,
        pointerEvents: 'none',
        transform: 'translateZ(0)',
        willChange: 'transform, opacity',
        filter: 'blur(40px)',
      })}
    />
  )
}

function PreBurstParticle({
  particle,
  originX,
  originY,
}: {
  particle: PreBurstParticleData
  originX: number
  originY: number
}) {
  const { angle, distance, size } = particle
  const angleRad = (angle * Math.PI) / 180
  const targetX = originX + Math.cos(angleRad) * distance
  const targetY = originY + Math.sin(angleRad) * distance

  return (
    <m.div
      initial={{ x: originX, y: originY, scale: 0, opacity: 0 }}
      animate={{
        x: [originX, targetX, targetX],
        y: [originY, targetY, targetY],
        scale: [0, 1, 0.5],
        opacity: [0, 1, 0],
      }}
      transition={{
        duration: 0.12,
        times: [0, 0.5, 1],
        ease: COIN_FOUNTAIN_EASINGS.anticipationCompress,
      }}
      style={sx({
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: '50%',
        background: COIN_FOUNTAIN_COLORS.goldPrimary,
        pointerEvents: 'none',
        transform: 'translateZ(0)',
        willChange: 'transform, opacity',
      })}
    />
  )
}
