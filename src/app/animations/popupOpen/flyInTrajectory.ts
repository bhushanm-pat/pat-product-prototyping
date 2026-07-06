/**
 * Fly-in trajectory — the popup starts small on the clicked icon and flies
 * along an arc that carries it slightly past its rest center (the overshoot
 * apex), then springs back and settles.
 *
 * The flight targets the apex directly so deceleration, peak scale, and the
 * turn-back all land on the same keyframe. Ending the flight at the rest
 * center and appending an outward overshoot afterwards reads as the popup
 * stopping at its goal, sliding past it, and being pushed back — the settle
 * phase must only ever move toward rest.
 */

import { sampleArcFlight } from './arcFlight'
import { clamp01, MIN_ARC_DISTANCE, type ResolvedPoint, type TrajectoryArrays } from './types'

/**
 * Appends the spring-back phase after the flight apex: the popup eases back
 * from the apex, dips slightly past rest, drifts, and rests. `apexRatio` is
 * the apex displacement as a fraction of the icon-to-center distance.
 */
function appendSettlePhase(
  t: TrajectoryArrays,
  force: number,
  dx: number,
  dy: number,
  apexRatio: number,
  apexScale: number,
): void {
  const apexT = t.times[t.times.length - 1] ?? 0
  const scaleBounce = 1.0 - (0.005 + force * 0.03)
  const bounceT = apexT + 0.05 + force * 0.03

  // Spring back through rest into a slight undershoot
  t.x.push(-dx * apexRatio * 0.3)
  t.y.push(-dy * apexRatio * 0.3)
  t.times.push(bounceT)
  t.scale.push(scaleBounce)
  t.opacity.push(1)

  // Gentle drift to rest
  const settleT = bounceT + (1.0 - bounceT) * 0.5
  t.x.push(dx * apexRatio * 0.02)
  t.y.push(dy * apexRatio * 0.02)
  t.times.push(settleT)
  t.scale.push(1.0 + (apexScale - 1.0) * 0.02)
  t.opacity.push(1)

  // Final rest
  t.x.push(0)
  t.y.push(0)
  t.times.push(1)
  t.scale.push(1)
  t.opacity.push(1)
}

/**
 * Fly-in OPEN: one continuous arc flight from the icon through the rest
 * center to the overshoot apex, where scale also peaks, followed by a smooth
 * spring-back settle.
 *
 * Output positions are offsets relative to `center` (the popup's rest position).
 */
export function computeArcTrajectory(from: ResolvedPoint, center: ResolvedPoint, force: number): TrajectoryArrays {
  const f = clamp01(force)
  const dx = center.x - from.x
  const dy = center.y - from.y
  const distance = Math.sqrt(dx * dx + dy * dy)

  // Overshoot magnitude and apex timing scale with force:
  // soft = subtle/slow/late, hard = pronounced/fast/early.
  const posOvershoot = 0.005 + f * 0.05
  const apexScale = 1.01 + f * 0.09
  const apexT = 0.85 - f * 0.11

  // Icon effectively at center: grow in place, overshoot scale only.
  const apexRatio = distance < MIN_ARC_DISTANCE ? 0 : posOvershoot
  const apex: ResolvedPoint = { x: center.x + dx * apexRatio, y: center.y + dy * apexRatio }

  const arrays = sampleArcFlight(from, apex, f, {
    flightEnd: apexT,
    endScale: apexScale,
    scaleGrowthPower: 1.5 + f * 1.5,
  })

  // sampleArcFlight emits offsets relative to its target (the apex);
  // shift them into rest-center space.
  const shiftX = dx * apexRatio
  const shiftY = dy * apexRatio
  for (let i = 0; i < arrays.x.length; i++) {
    arrays.x[i] = (arrays.x[i] ?? 0) + shiftX
    arrays.y[i] = (arrays.y[i] ?? 0) + shiftY
  }

  appendSettlePhase(arrays, f, dx, dy, apexRatio, apexScale)

  return arrays
}
