/**
 * Bubble-pop trajectory — same icon-to-center flight as fly-in, but the popup
 * lands with a jelly wobble: asymmetric scaleX/scaleY oscillation while it
 * scales into place, finishing with a skew jiggle.
 *
 * The flight grows in one continuous motion all the way to the inflation peak
 * (slightly over full size), with the wide-and-flat splat building over the
 * final stretch. Arriving undersized and re-inflating afterwards reads as the
 * bubble stalling and then being pumped up a second time.
 */

import { sampleArcFlight } from './arcFlight'
import { toExtended } from './trajectoryChannels'
import { clamp01, type ExtendedTrajectoryArrays, type ResolvedPoint } from './types'

/** Timeline fraction at which the flight arrives at the inflation peak. */
const FLIGHT_END = 0.63

/** Flight-progress fraction where the wide-and-flat splat starts building. */
const SPLAT_RAMP_START = 0.85

/**
 * Bubble pop OPEN: arc flight from the icon growing continuously to the
 * inflation peak (~63% of the timeline), splatting wide-and-flat on arrival,
 * then a jelly wobble with halving decay and a final skew jiggle.
 */
export function computeBubblePopTrajectory(
  from: ResolvedPoint,
  center: ResolvedPoint,
  force: number,
): ExtendedTrajectoryArrays {
  const f = clamp01(force)

  // Jelly character scales with intensity
  const wobbleAmp = 0.05 + f * 0.09 // ±5% (soft) -> ±14%
  const skewAmp = 2.5 + f * 5.5 // 2.5° -> 8° final jiggle
  const peakScale = 1.04 + f * 0.06 // inflation peak the flight grows into

  const t = toExtended(
    sampleArcFlight(from, center, f, {
      flightEnd: FLIGHT_END,
      endScale: peakScale,
      scaleGrowthPower: 1.6 + f * 1.2,
    }),
  )

  // The splat deforms over the final stretch of the flight, widest-and-
  // flattest on the arrival keyframe — deformation and peak scale together.
  const a = wobbleAmp
  for (let i = 0; i < t.times.length; i++) {
    const progress = (t.times[i] ?? 0) / FLIGHT_END
    if (progress <= SPLAT_RAMP_START) continue
    const w = (progress - SPLAT_RAMP_START) / (1 - SPLAT_RAMP_START)
    t.scaleX[i] = 1 + a * w
    t.scaleY[i] = 1 - a * w
  }

  const push = (tl: number, s: number, sx: number, sy: number, sk: number) => {
    t.x.push(0)
    t.y.push(0)
    t.times.push(tl)
    t.scale.push(s)
    t.scaleX.push(sx)
    t.scaleY.push(sy)
    t.rotate.push(0)
    t.skewX.push(sk)
    t.opacity.push(1)
  }

  // Jelly deflation: bounce tall-and-thin from the arrival splat, halving decay
  push(0.71, 0.97, 1 - a * 0.6, 1 + a * 0.6, 0)
  push(0.78, 1.01, 1 + a * 0.3, 1 - a * 0.3, 0)
  push(0.84, 1.0, 1 - a * 0.12, 1 + a * 0.12, 0)

  // Final skew jiggle — the last bit of jelly coming to rest
  push(0.89, 1.0, 1, 1, -skewAmp)
  push(0.94, 1.0, 1, 1, skewAmp * 0.45)
  push(0.98, 1.0, 1, 1, -skewAmp * 0.15)
  push(1.0, 1.0, 1, 1, 0)

  return t
}
