/**
 * Slam-down trajectory — fly-in with a punch: a faster, more aggressive
 * flight from the icon straight into the floor hit below center — squashing
 * flat on arrival, then a rebound hop and a small decaying shake before rest.
 *
 * The flight targets the impact point directly (not the rest center) so the
 * popup slams into the floor in one continuous motion. Ending the flight at
 * rest and appending the drop afterwards reads as the popup arriving, parking,
 * and then being pushed down.
 */

import { sampleArcFlight } from './arcFlight'
import { toExtended } from './trajectoryChannels'
import { clamp01, MIN_ARC_DISTANCE, type ExtendedTrajectoryArrays, type ResolvedPoint } from './types'

/** Timeline fraction at which the flight hits the floor. */
const FLIGHT_END = 0.56

/** Flight-progress fraction where the impact squash starts building. */
const SQUASH_RAMP_START = 0.85

/**
 * Slam down OPEN: aggressive arc flight from the icon into the floor hit —
 * the popup arrives a little below center with the squash already compressing
 * over the final stretch — then hops back up and shudders to rest.
 */
export function computeSlamDownTrajectory(
  from: ResolvedPoint,
  center: ResolvedPoint,
  force: number,
): ExtendedTrajectoryArrays {
  const f = clamp01(force)

  // Impact character scales with intensity
  const dropPx = 10 + f * 22 // downward overshoot past center: 10px -> 32px
  const squashY = 0.9 - f * 0.08 // floor squash: 0.90 -> 0.82
  const squashX = 1 + (1 - squashY) * 0.7 // widens as it flattens
  const hopPx = 6 + f * 16 // rebound hop height: 6px -> 22px
  const shakeAmp = 2 + f * 5 // landing shake: 2px -> 7px

  const dx = center.x - from.x
  const dy = center.y - from.y
  const distance = Math.sqrt(dx * dx + dy * dy)

  // Icon effectively at center: squash in place instead of dropping.
  const impactDrop = distance < MIN_ARC_DISTANCE ? 0 : dropPx
  const impact: ResolvedPoint = { x: center.x, y: center.y + impactDrop }

  // Flight is faster and more direct than fly-in: force floor of 0.6 keeps
  // the launch explosive even at low intensity.
  const t = toExtended(
    sampleArcFlight(from, impact, Math.max(0.6, f), {
      flightEnd: FLIGHT_END,
      endScale: 1,
      scaleGrowthPower: 2.4 + f * 0.8,
    }),
  )

  // sampleArcFlight emits offsets relative to its target (the impact point);
  // shift them into rest-center space.
  for (let i = 0; i < t.y.length; i++) {
    t.y[i] = (t.y[i] ?? 0) + impactDrop
  }

  // The squash compresses over the final stretch of the flight, flattest on
  // the impact keyframe — deformation and arrival peak together.
  for (let i = 0; i < t.times.length; i++) {
    const progress = (t.times[i] ?? 0) / FLIGHT_END
    if (progress <= SQUASH_RAMP_START) continue
    const w = (progress - SQUASH_RAMP_START) / (1 - SQUASH_RAMP_START)
    t.scaleX[i] = 1 + (squashX - 1) * w
    t.scaleY[i] = 1 - (1 - squashY) * w
  }

  const push = (px: number, py: number, tl: number, s: number, sx: number, sy: number) => {
    t.x.push(px)
    t.y.push(py)
    t.times.push(tl)
    t.scale.push(s)
    t.scaleX.push(sx)
    t.scaleY.push(sy)
    t.rotate.push(0)
    t.skewX.push(0)
    t.opacity.push(1)
  }

  // Rebound hop off the floor, slightly stretched
  push(0, -hopPx, 0.65, 1.01, 0.99, 1.04)

  // Second, smaller landing squash
  push(0, impactDrop * 0.25, 0.72, 1, 1 + (squashX - 1) * 0.4, 1 - (1 - squashY) * 0.4)

  // Decaying shake — the "hit the floor with power" shudder
  push(-shakeAmp, 0, 0.78, 1, 1, 1)
  push(shakeAmp * 0.7, 0, 0.83, 1, 1, 1)
  push(-shakeAmp * 0.45, 0, 0.88, 1, 1, 1)
  push(shakeAmp * 0.2, 0, 0.93, 1, 1, 1)

  // Rest
  push(0, 0, 1, 1, 1, 1)

  return t
}
