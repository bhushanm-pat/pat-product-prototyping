/**
 * Card-deal trajectory — the icon is the dealer: it flicks the popup out
 * like a playing card. The card spins as it flies (spin direction follows
 * the travel direction), its silhouette fluttering in the air, and the spin
 * decelerates to exactly zero at touch-down — the card squares up as it
 * lands, presses onto the felt, and skids the last stretch into place.
 *
 * Unlike the spring-based styles there is no overshoot and no bounce: the
 * flight is one continuous ease-out arc to the rest center, and the long
 * deceleration tail after touch-down IS the friction skid.
 *
 * The close is the dealer retrieving the card: a slight pick-up lift, an
 * accelerating spin-back sweep along the reverse arc, and a tuck — pressed
 * flat into the icon as it vanishes.
 */

import { cBezier, computeArcControlPoints, sampleArcFlight } from './arcFlight'
import { pushFrame, toExtended } from './trajectoryChannels'
import { clamp01, MIN_ARC_DISTANCE, type ExtendedTrajectoryArrays, type ResolvedPoint } from './types'

/** Flight-progress fraction where the card touches the felt, by force. */
function touchDownProgress(force: number): number {
  return 0.62 - force * 0.1
}

/** Spin direction follows the horizontal travel component. */
function spinSign(travelX: number): number {
  return travelX >= 0 ? 1 : -1
}

/**
 * Card deal OPEN: one continuous flicked flight from the icon to the rest
 * center — airborne spin and flutter until touch-down, then a felt press
 * releasing through the skid tail.
 *
 * Output positions are offsets relative to `center` (the popup's rest position).
 */
export function computeCardDealTrajectory(
  from: ResolvedPoint,
  center: ResolvedPoint,
  force: number,
): ExtendedTrajectoryArrays {
  const f = clamp01(force)
  const dx = center.x - from.x

  // Deal character scales with intensity
  const spinDeg = spinSign(dx) * (180 + f * 360) // half turn -> 1.5 turns
  const flutterAmp = 0.025 + f * 0.045 // airborne silhouette flutter
  const pressAmp = 0.03 + f * 0.045 // felt press on touch-down
  const pTouch = touchDownProgress(f)

  // The flick is inherently fast: force floor keeps the launch snappy and
  // the arc flat even at feather intensity.
  const flight = sampleArcFlight(from, center, Math.max(0.5, f), {
    flightEnd: 1,
    endScale: 1,
    scaleGrowthPower: 2.2 + f * 0.8,
  })

  const t = toExtended({ x: [], y: [], times: [], scale: [], opacity: [] })

  for (let i = 0; i < flight.times.length; i++) {
    const p = flight.times[i] ?? 0 // flightEnd is 1, so times double as progress
    let rot = 0
    let sx: number
    let sy: number
    if (p < pTouch) {
      // Airborne: spin decelerates to zero at touch-down; the silhouette
      // flutters with the spin angle, calming as the spin slows.
      const q = p / pTouch
      rot = -spinDeg * Math.pow(1 - q, 1.9)
      const flutter = flutterAmp * (1 - q) * Math.sin(2 * rot * (Math.PI / 180))
      sx = 1 + flutter
      sy = 1 - 0.6 * flutter
    } else {
      // Grounded: pressed onto the felt at contact, releasing linearly
      // through the skid so the card only rests on the final keyframe.
      const g = (p - pTouch) / (1 - pTouch)
      const press = pressAmp * (1 - g)
      sx = 1 + press * 0.5
      sy = 1 - press
    }
    pushFrame(t, flight.x[i] ?? 0, flight.y[i] ?? 0, p, flight.scale[i] ?? 1, sx, sy, rot)
  }

  return t
}

/**
 * Card deal CLOSE: the dealer retrieves the card — pick-up lift with a
 * corner tilt, an accelerating spin-back sweep along the reverse arc, and a
 * tuck pressed flat into the icon while vanishing.
 *
 * Output positions are offsets relative to `center` (the popup's rest position).
 */
export function computeCardDealCloseTrajectory(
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

  const spinDeg = spinSign(dx) * (140 + f * 220)
  const flutterAmp = 0.02 + f * 0.04
  const tiltDeg = spinSign(dx) * 6
  const liftY = -(8 + f * 4)

  const t = toExtended({ x: [], y: [], times: [], scale: [], opacity: [] })

  // Pick-up: lifted off the felt by a corner — the turning point of the sweep.
  pushFrame(t, 0, 0, 0, 1, 1, 1, 0)
  pushFrame(t, 0, liftY, 0.16, 1.04, 1, 1, tiltDeg)

  // Sweep back: reverse arc into the icon, accelerating, spinning up, the
  // lift offset blending out as the sweep takes over.
  const { cp1, cp2 } = computeArcControlPoints(from, center, f)
  const rCp1 = { x: cp2.x, y: cp2.y }
  const rCp2 = { x: cp1.x, y: cp1.y }
  const flightStart = 0.16
  const flightEnd = 0.88
  const flightSamples = 16
  const fadeStart = 0.6

  for (let i = 1; i <= flightSamples; i++) {
    const p = i / flightSamples
    const curveT = Math.pow(p, 1.85 - f * 0.25)
    const blendOut = (1 - p) * (1 - p)
    const rot = tiltDeg * blendOut + spinDeg * Math.pow(p, 1.6)
    const flutter = flutterAmp * Math.sin(Math.PI * p) * Math.sin(2 * rot * (Math.PI / 180))
    pushFrame(
      t,
      cBezier(curveT, center.x, rCp1.x, rCp2.x, from.x) - center.x,
      cBezier(curveT, center.y, rCp1.y, rCp2.y, from.y) - center.y + liftY * blendOut,
      flightStart + p * (flightEnd - flightStart),
      1.04 * (1 - 0.94 * curveT),
      1 + flutter,
      1 - 0.6 * flutter,
      rot,
      p < fadeStart ? 1 : 1 - ((p - fadeStart) / (1 - fadeStart)) * 0.55,
    )
  }

  // Tuck: pressed flat onto the deck, vanishing into the icon.
  pushFrame(t, dx, dy, 0.94, 0.05, 1.06, 0.88, spinDeg, 0.2)
  pushFrame(t, dx, dy, 1, 0, 1, 1, spinDeg, 0)

  return t
}
