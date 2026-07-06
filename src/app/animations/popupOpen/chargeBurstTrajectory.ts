/**
 * Charge-burst trajectory — the premium-chest pattern: the icon charges the
 * popup before releasing it. The seed vibrates on the icon with accelerating
 * pulses while energy builds, compresses hard, then bursts along the arc with
 * velocity stretch, passing through the rest center to an apex and landing
 * with an elastic ricochet — a decaying oscillation that crosses the rest
 * center several times before settling.
 *
 * The close is a vacuum recall: a brief inhale, then the popup is sucked
 * back along the reverse arc, elongating toward the icon as it shrinks,
 * staying stretched until it is absorbed.
 */

import {
  cBezier,
  computeArcControlPoints,
  FLIGHT_START_SCALE,
  sampleArcFlight,
} from '@/app/animations/popupOpen/arcFlight'
import { projectStretch, pushFrame, toExtended } from '@/app/animations/popupOpen/trajectoryChannels'
import {
  clamp01,
  MIN_ARC_DISTANCE,
  type ExtendedTrajectoryArrays,
  type ResolvedPoint,
} from '@/app/animations/popupOpen/types'

/** Scale the popup is compressed to right before the burst. */
const COMPRESS_SCALE = 0.1

interface BurstCharacter {
  /** |dx| / distance — horizontal share of the travel direction. */
  ux: number
  /** |dy| / distance — vertical share of the travel direction. */
  uy: number
  /** Unit vector perpendicular to the travel direction (jitter axis). */
  perp: ResolvedPoint
  /** Peak stretch along the travel line. */
  stretchAmt: number
}

function computeBurstCharacter(dx: number, dy: number, distance: number, force: number): BurstCharacter {
  if (distance < MIN_ARC_DISTANCE) {
    return { ux: 0, uy: 0, perp: { x: 0, y: 0 }, stretchAmt: 0 }
  }
  return {
    ux: Math.abs(dx) / distance,
    uy: Math.abs(dy) / distance,
    perp: { x: -dy / distance, y: dx / distance },
    stretchAmt: 0.1 + force * 0.1,
  }
}

interface ChargePhaseInput {
  iconX: number
  iconY: number
  chargeEnd: number
  force: number
  character: BurstCharacter
}

/**
 * Charge phase: the seed vibrates on the icon — alternating jitter with
 * growing amplitude, scale pulsing up as energy builds, rotation trembling —
 * then compresses hard just before release.
 */
function appendChargePhase(t: ExtendedTrajectoryArrays, input: ChargePhaseInput): void {
  const { iconX, iconY, chargeEnd, force, character: c } = input
  const jitterAmp = 2.5 + force * 3
  const rotJitter = 1.5 + force * 2.5
  const compress = projectStretch(c.ux, c.uy, -0.35 * c.stretchAmt)

  pushFrame(t, iconX, iconY, 0, FLIGHT_START_SCALE, 1, 1, 0)
  const jolt = (frac: number, amp: number, scale: number, rot: number) => {
    const jx = iconX + c.perp.x * jitterAmp * amp
    const jy = iconY + c.perp.y * jitterAmp * amp
    pushFrame(t, jx, jy, chargeEnd * frac, scale, 1, 1, rot)
  }
  jolt(0.3, 0.5, 0.13, rotJitter * 0.4)
  jolt(0.52, -0.8, 0.15, -rotJitter * 0.7)
  jolt(0.72, 1, 0.165, rotJitter)
  // The gather: compressed hard against the icon, dead centered, ready to fire.
  pushFrame(t, iconX, iconY, chargeEnd * 0.88, COMPRESS_SCALE, compress.sx, compress.sy, 0)
}

/**
 * Charge burst OPEN: vibrating charge on the icon, hard compress, explosive
 * burst along the arc through the rest center to the apex, then an elastic
 * ricochet — decaying oscillation across the center — into rest.
 *
 * Output positions are offsets relative to `center` (the popup's rest position).
 */
export function computeChargeBurstTrajectory(
  from: ResolvedPoint,
  center: ResolvedPoint,
  force: number,
): ExtendedTrajectoryArrays {
  const f = clamp01(force)
  const dx = center.x - from.x
  const dy = center.y - from.y
  const distance = Math.sqrt(dx * dx + dy * dy)
  const inPlace = distance < MIN_ARC_DISTANCE
  const c = computeBurstCharacter(dx, dy, distance, f)

  // Character scales with intensity; harder = shorter charge, earlier apex.
  const chargeEnd = 0.24 - f * 0.06
  const apexRatio = inPlace ? 0 : 0.015 + f * 0.045
  const apexScale = 1.03 + f * 0.06
  const apexT = 0.55 - f * 0.05
  const kick = (dx >= 0 ? 1 : -1) * (1.5 + f * 4)

  const apex: ResolvedPoint = { x: center.x + dx * apexRatio, y: center.y + dy * apexRatio }
  const t = toExtended({ x: [], y: [], times: [], scale: [], opacity: [] })

  appendChargePhase(t, {
    iconX: inPlace ? 0 : from.x - center.x,
    iconY: inPlace ? 0 : from.y - center.y,
    chargeEnd,
    force: f,
    character: c,
  })

  // Burst: violent release (high force floor) from the compressed seed,
  // flying icon -> apex in one motion with velocity stretch that blends out
  // of the compress squash and relaxes to neutral at the apex.
  const flightStart = inPlace ? center : from
  const flight = sampleArcFlight(flightStart, apex, Math.max(0.7, f), {
    flightEnd: 1,
    endScale: apexScale,
    scaleGrowthPower: 2.6 + f * 0.6,
    startScale: COMPRESS_SCALE,
  })
  const apexShiftX = apex.x - center.x
  const apexShiftY = apex.y - center.y
  for (let i = 1; i < flight.times.length; i++) {
    const p = flight.times[i] ?? 0 // flightEnd is 1, so times double as progress
    const stretch = c.stretchAmt * (Math.sin(Math.PI * p) - 0.35 * (1 - p) * (1 - p))
    const deform = projectStretch(c.ux, c.uy, stretch)
    const px = (flight.x[i] ?? 0) + apexShiftX
    const py = (flight.y[i] ?? 0) + apexShiftY
    const rot = kick * 0.3 * Math.sin(Math.PI * p)
    pushFrame(t, px, py, chargeEnd + p * (apexT - chargeEnd), flight.scale[i] ?? 1, deform.sx, deform.sy, rot)
  }

  // Elastic ricochet: decaying oscillation across the rest center — every
  // swing crosses the goal with halving amplitude until it sits.
  const swing = (tl: number, amp: number, scale: number, s: number, rot: number) => {
    const d = projectStretch(c.ux, c.uy, s * c.stretchAmt)
    pushFrame(t, dx * apexRatio * amp, dy * apexRatio * amp, tl, scale, d.sx, d.sy, rot)
  }
  const over = apexScale - 1
  swing(apexT + 0.11, -0.45, 1 - over * 0.55, -0.28, -kick)
  swing(apexT + 0.205, 0.18, 1 + over * 0.22, 0.12, kick * 0.4)
  swing(apexT + 0.285, -0.06, 1 - over * 0.08, -0.05, -kick * 0.13)
  pushFrame(t, 0, 0, 1, 1, 1, 1, 0)

  return t
}

/**
 * Charge burst CLOSE: vacuum recall — a brief inhale, then the popup is
 * sucked back along the reverse arc, elongating toward the icon while it
 * shrinks, wobbling against the pull, absorbed still stretched.
 *
 * Output positions are offsets relative to `center` (the popup's rest position).
 */
export function computeChargeBurstCloseTrajectory(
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

  const c = computeBurstCharacter(dx, dy, distance, f)
  const suckAmt = 0.12 + f * 0.12
  const wobble = 2 + f * 3
  const antX = -dx * 0.012 * (1 + f)
  const antY = -dy * 0.012 * (1 + f)

  const t = toExtended({ x: [], y: [], times: [], scale: [], opacity: [] })

  // Inhale: a breath against the pull — the turning point of the recall.
  const inhale = projectStretch(c.ux, c.uy, 0.3 * suckAmt)
  pushFrame(t, 0, 0, 0, 1, 1, 1, 0)
  pushFrame(t, antX, antY, 0.12, 1.05, inhale.sx, inhale.sy, 0)

  // Suck: accelerating reverse arc, elongated toward the icon while
  // shrinking, the inhale offset blending out as the pull takes over.
  const { cp1, cp2 } = computeArcControlPoints(from, center, f)
  const rCp1 = { x: cp2.x, y: cp2.y }
  const rCp2 = { x: cp1.x, y: cp1.y }
  const flightStart = 0.12
  const flightEnd = 0.86
  const flightSamples = 16

  for (let i = 1; i <= flightSamples; i++) {
    const p = i / flightSamples
    const curveT = Math.pow(p, 2.1 - f * 0.3)
    const blendOut = (1 - p) * (1 - p)
    const deform = projectStretch(c.ux, c.uy, suckAmt * (0.3 + 0.7 * Math.sin(Math.PI * p)))
    const fadeStart = 0.62
    pushFrame(
      t,
      cBezier(curveT, center.x, rCp1.x, rCp2.x, from.x) - center.x + antX * blendOut,
      cBezier(curveT, center.y, rCp1.y, rCp2.y, from.y) - center.y + antY * blendOut,
      flightStart + p * (flightEnd - flightStart),
      1.05 * (1 - 0.96 * curveT),
      deform.sx,
      deform.sy,
      wobble * Math.sin(2.5 * Math.PI * p) * (1 - p),
      p < fadeStart ? 1 : 1 - ((p - fadeStart) / (1 - fadeStart)) * 0.55,
    )
  }

  // Absorb: still elongated toward the icon, vanishing into it.
  const absorb = projectStretch(c.ux, c.uy, 0.5 * suckAmt)
  pushFrame(t, dx, dy, 0.93, 0.04, absorb.sx, absorb.sy, 0, 0.2)
  pushFrame(t, dx, dy, 1, 0, 1, 1, 0, 0)

  return t
}
