/**
 * Slingshot trajectory — the icon is the emitter: it draws the popup back
 * like a slingshot pouch (wind-up recoil away from center, compressing),
 * then whips it along the arc — the popup leans into its travel direction
 * and stretches along the launch line, deformation peaking at max velocity —
 * through the rest center to the overshoot apex, where position, scale,
 * rotation, and stretch all turn together, settling with a damped pendulum.
 *
 * The close is the reverse: a brief anticipation away from the icon, an
 * accelerating whip back along the reverse arc, and an absorb — the popup
 * squashes flat against the icon as it shrinks to nothing.
 */

import { cBezier, computeArcControlPoints, FLIGHT_START_SCALE, sampleArcFlight } from './arcFlight'
import { projectStretch, pushFrame, toExtended } from './trajectoryChannels'
import { clamp01, MIN_ARC_DISTANCE, type ExtendedTrajectoryArrays, type ResolvedPoint } from './types'

/** Scale the popup is compressed to at full wind-up. */
const WINDUP_SCALE = 0.095

/**
 * Launch-line character shared by open and close: how much the popup leans
 * (rotation, signed by the horizontal travel component) and stretches along
 * the travel line, projected onto the screen axes.
 */
interface LaunchCharacter {
  /** Peak lean in degrees, signed by horizontal travel direction. */
  leanDeg: number
  /** Peak stretch along the travel line (fraction, e.g. 0.12 = +12%). */
  stretchAmt: number
  /** |dx| / distance — horizontal share of the travel direction. */
  ux: number
  /** |dy| / distance — vertical share of the travel direction. */
  uy: number
}

function computeLaunchCharacter(dx: number, dy: number, distance: number, force: number): LaunchCharacter {
  if (distance < MIN_ARC_DISTANCE) {
    return { leanDeg: 0, stretchAmt: 0, ux: 0, uy: 0 }
  }
  return {
    leanDeg: (dx / distance) * (4 + force * 10),
    stretchAmt: 0.06 + force * 0.12,
    ux: Math.abs(dx) / distance,
    uy: Math.abs(dy) / distance,
  }
}

interface SlingshotSettleInput {
  force: number
  dx: number
  dy: number
  apexRatio: number
  apexT: number
  character: LaunchCharacter
}

/**
 * Damped pendulum settle after the apex: position, scale, lean, and stretch
 * all oscillate back toward rest together — never outward again.
 */
function appendSettlePhase(t: ExtendedTrajectoryArrays, input: SlingshotSettleInput): void {
  const { force, dx, dy, apexRatio, apexT, character: c } = input
  const bounceT = apexT + 0.06 + force * 0.02
  const jiggleT = bounceT + 0.08
  const driftT = jiggleT + (1 - jiggleT) * 0.55
  const bounce = projectStretch(c.ux, c.uy, -0.35 * c.stretchAmt)
  const jiggle = projectStretch(c.ux, c.uy, 0.12 * c.stretchAmt)
  const drift = projectStretch(c.ux, c.uy, -0.03 * c.stretchAmt)
  const bx = -dx * apexRatio * 0.25
  const by = -dy * apexRatio * 0.25
  pushFrame(t, bx, by, bounceT, 0.985 - force * 0.02, bounce.sx, bounce.sy, -c.leanDeg * 0.35)
  pushFrame(t, dx * apexRatio * 0.06, dy * apexRatio * 0.06, jiggleT, 1.004, jiggle.sx, jiggle.sy, c.leanDeg * 0.12)
  pushFrame(t, bx * 0.06, by * 0.06, driftT, 0.999, drift.sx, drift.sy, -c.leanDeg * 0.03)
  pushFrame(t, 0, 0, 1, 1, 1, 1, 0)
}

/**
 * Slingshot OPEN: wind-up recoil into the icon, whip launch along the arc
 * with motion-aligned lean and stretch, one continuous pass through the rest
 * center to the apex, then a damped pendulum settle.
 *
 * Output positions are offsets relative to `center` (the popup's rest position).
 */
export function computeSlingshotTrajectory(
  from: ResolvedPoint,
  center: ResolvedPoint,
  force: number,
): ExtendedTrajectoryArrays {
  const f = clamp01(force)
  const dx = center.x - from.x
  const dy = center.y - from.y
  const distance = Math.sqrt(dx * dx + dy * dy)
  const inPlace = distance < MIN_ARC_DISTANCE
  const c = computeLaunchCharacter(dx, dy, distance, f)

  // Character scales with intensity; harder = deeper draw, earlier apex.
  const recoilRatio = inPlace ? 0 : 0.04 + f * 0.06
  const apexRatio = inPlace ? 0 : 0.01 + f * 0.05
  const apexScale = 1.02 + f * 0.05
  const recoilT = 0.16 - f * 0.03
  const apexT = 0.72 - f * 0.1

  const recoilPoint: ResolvedPoint = {
    x: from.x + (from.x - center.x) * recoilRatio,
    y: from.y + (from.y - center.y) * recoilRatio,
  }
  const apex: ResolvedPoint = { x: center.x + dx * apexRatio, y: center.y + dy * apexRatio }

  const t = toExtended({ x: [], y: [], times: [], scale: [], opacity: [] })

  // Wind-up: the icon draws the popup back, compressing it against itself.
  // Eases out into the full draw — the turning point has zero velocity.
  const startX = inPlace ? 0 : from.x - center.x
  const startY = inPlace ? 0 : from.y - center.y
  const recoilX = inPlace ? 0 : recoilPoint.x - center.x
  const recoilY = inPlace ? 0 : recoilPoint.y - center.y
  const midDeform = projectStretch(c.ux, c.uy, -0.25 * c.stretchAmt)
  const drawDeform = projectStretch(c.ux, c.uy, -0.4 * c.stretchAmt)
  pushFrame(t, startX, startY, 0, FLIGHT_START_SCALE, 1, 1, 0)
  const midX = startX + (recoilX - startX) * 0.8
  const midY = startY + (recoilY - startY) * 0.8
  pushFrame(t, midX, midY, recoilT * 0.55, 0.105, midDeform.sx, midDeform.sy, -c.leanDeg * 0.3)
  pushFrame(t, recoilX, recoilY, recoilT, WINDUP_SCALE, drawDeform.sx, drawDeform.sy, -c.leanDeg * 0.5)

  // Whip launch: explosive release (force floor keeps the whip snappy even
  // at feather intensity) flying recoil point -> apex in one motion.
  const flight = sampleArcFlight(recoilPoint, apex, Math.max(0.45, f), {
    flightEnd: 1,
    endScale: apexScale,
    scaleGrowthPower: 2 + f,
    startScale: WINDUP_SCALE,
  })

  // sampleArcFlight emits offsets relative to its target (the apex);
  // shift into rest-center space and overlay lean + stretch, both peaking
  // at max velocity mid-flight and relaxing to neutral at the apex. The
  // (1 - p)^2 terms blend out of the wind-up pose for continuity.
  const apexShiftX = apex.x - center.x
  const apexShiftY = apex.y - center.y
  for (let i = 1; i < flight.times.length; i++) {
    const p = flight.times[i] ?? 0 // flightEnd is 1, so times double as progress
    const rot = c.leanDeg * (0.8 * Math.sin(Math.PI * p) - 0.5 * (1 - p) * (1 - p))
    const stretch = c.stretchAmt * (Math.sin(Math.PI * p) - 0.4 * (1 - p) * (1 - p))
    const deform = projectStretch(c.ux, c.uy, stretch)
    const px = (flight.x[i] ?? 0) + apexShiftX
    const py = (flight.y[i] ?? 0) + apexShiftY
    pushFrame(t, px, py, recoilT + p * (apexT - recoilT), flight.scale[i] ?? 1, deform.sx, deform.sy, rot)
  }

  appendSettlePhase(t, { force: f, dx, dy, apexRatio, apexT, character: c })

  return t
}

/**
 * Slingshot CLOSE: anticipation away from the icon (the popup gathers
 * itself), an accelerating whip back along the reverse arc leaning into the
 * travel direction, then the absorb — squashed flat against the icon while
 * shrinking to nothing.
 *
 * Output positions are offsets relative to `center` (the popup's rest position).
 */
export function computeSlingshotCloseTrajectory(
  from: ResolvedPoint,
  center: ResolvedPoint,
  force: number,
): ExtendedTrajectoryArrays {
  const f = clamp01(force)
  const dx = from.x - center.x // direction: center -> icon
  const dy = from.y - center.y
  const distance = Math.sqrt(dx * dx + dy * dy)

  // Icon effectively at center: shrink in place.
  if (distance < MIN_ARC_DISTANCE) {
    return toExtended({
      x: [0, 0, 0],
      y: [0, 0, 0],
      times: [0, 0.6, 1],
      scale: [1, 0.5, 0],
      opacity: [1, 0.8, 0],
    })
  }

  // Travel direction is reversed on close, so the lean flips sign.
  const c = computeLaunchCharacter(-dx, -dy, distance, f)
  const antRatio = 0.015 + f * 0.02

  const t = toExtended({ x: [], y: [], times: [], scale: [], opacity: [] })

  // Anticipation: gather away from the icon — the turning point of the whip.
  const antDeform = projectStretch(c.ux, c.uy, -0.3 * c.stretchAmt)
  pushFrame(t, 0, 0, 0, 1, 1, 1, 0)
  pushFrame(t, -dx * antRatio, -dy * antRatio, 0.14, 1.03, antDeform.sx, antDeform.sy, -c.leanDeg * 0.4)

  // Whip back: reverse arc into the icon, accelerating, leaning into the
  // travel, stretching at max velocity, then squashing on arrival.
  const { cp1, cp2 } = computeArcControlPoints(from, center, f)
  const rCp1 = { x: cp2.x, y: cp2.y }
  const rCp2 = { x: cp1.x, y: cp1.y }
  const flightStart = 0.14
  const flightEnd = 0.84
  const flightSamples = 16

  for (let i = 1; i <= flightSamples; i++) {
    const p = i / flightSamples
    const curveT = Math.pow(p, 1.9 - f * 0.3)
    const rot = c.leanDeg * (0.85 * Math.sin(Math.PI * p) + 0.25 * p * p - 0.4 * (1 - p) * (1 - p))
    const stretch = c.stretchAmt * (0.9 * Math.sin(Math.PI * p) - 0.45 * p * p * p - 0.3 * (1 - p) * (1 - p))
    const deform = projectStretch(c.ux, c.uy, stretch)
    const fadeStart = 0.55
    pushFrame(
      t,
      cBezier(curveT, center.x, rCp1.x, rCp2.x, from.x) - center.x,
      cBezier(curveT, center.y, rCp1.y, rCp2.y, from.y) - center.y,
      flightStart + p * (flightEnd - flightStart),
      1.03 * (1 - 0.93 * curveT),
      deform.sx,
      deform.sy,
      rot,
      p < fadeStart ? 1 : 1 - ((p - fadeStart) / (1 - fadeStart)) * 0.55,
    )
  }

  // Absorb: squashed flat against the icon, vanishing into it.
  const absorbDeform = projectStretch(c.ux, c.uy, -0.5 * c.stretchAmt)
  pushFrame(t, dx, dy, 0.92, 0.05, absorbDeform.sx, absorbDeform.sy, c.leanDeg * 0.1, 0.2)
  pushFrame(t, dx, dy, 1, 0, 1, 1, 0, 0)

  return t
}
