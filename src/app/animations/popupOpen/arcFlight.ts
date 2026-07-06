/**
 * Shared arc-flight sampling for popup open animations.
 *
 * Every style flies the popup out of the clicked icon into the viewport
 * center along a cubic Bezier arc, growing from a small seed scale. Styles
 * differ in flight tempo and in the landing phase they append afterwards.
 */

import { clamp01, MIN_ARC_DISTANCE, type ResolvedPoint, type TrajectoryArrays } from './types'

/** Scale the popup starts at while sitting on the icon. */
export const FLIGHT_START_SCALE = 0.12

/** Cubic Bezier interpolation: evaluates B(t) for control points p0, p1, p2, p3. */
export function cBezier(t: number, p0: number, p1: number, p2: number, p3: number): number {
  const u = 1 - t
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3
}

interface ArcControlPoints {
  cp1: ResolvedPoint
  cp2: ResolvedPoint
}

/**
 * Computes two cubic Bezier control points for the arc from -> center.
 *
 * CP1 sits ~1/3 along the path from `from`, offset perpendicular (controls departure).
 * CP2 sits ~2/3 along the path toward `center`, with minimal offset (arrives straight).
 * `force` scales arc intensity: soft = wider sweeping arc, hard = tighter direct path.
 */
export function computeArcControlPoints(from: ResolvedPoint, center: ResolvedPoint, force: number): ArcControlPoints {
  const dx = center.x - from.x
  const dy = center.y - from.y
  const distance = Math.sqrt(dx * dx + dy * dy)

  // Perpendicular direction — always arc "upward" (lower Y)
  const perpX = -dy / distance
  const perpY = dx / distance
  const sign = perpY <= 0 ? 1 : -1

  // Arc offset: soft = wider, hard = tighter
  const arcRatio = 0.25 - force * 0.15
  const arcOffset = distance * arcRatio

  const cp1: ResolvedPoint = {
    x: from.x + dx * 0.33 + perpX * arcOffset * sign,
    y: from.y + dy * 0.33 + perpY * arcOffset * sign,
  }

  const cp2: ResolvedPoint = {
    x: from.x + dx * 0.67 + perpX * arcOffset * 0.25 * sign,
    y: from.y + dy * 0.67 + perpY * arcOffset * 0.25 * sign,
  }

  return { cp1, cp2 }
}

/** Dense curve sampling resolution over the cubic Bezier flight. */
const ARC_SAMPLES = 20

/**
 * Speed curve: maps timeline progress (0-1) to position along the Bezier (0-1).
 * Soft blends toward quintic smootherstep (near-constant speed); hard blends
 * toward an aggressive ease-out (explosive launch, dramatic deceleration).
 */
function speedCurve(t: number, force: number): number {
  if (t <= 0) return 0
  if (t >= 1) return 1
  const smootherstep = t * t * t * (t * (t * 6 - 15) + 10)
  const easeOut = 1 - Math.pow(1 - t, 2.0 + force * 2.5)
  return smootherstep * (1 - force) + easeOut * force
}

export interface ArcFlightOptions {
  /** Timeline fraction (0-1) at which the flight ends. */
  flightEnd: number
  /** Scale the popup has reached when the flight ends. */
  endScale: number
  /** Ease-out power of the scale growth (higher = explosive early growth). */
  scaleGrowthPower: number
  /** Scale the popup starts the flight at. Defaults to `FLIGHT_START_SCALE`. */
  startScale?: number
}

/**
 * Samples the flight phase: the popup leaves the icon small and arcs to the
 * popup's rest center, growing as it travels. Fully opaque throughout — the
 * flight itself IS the "coming out of the icon" moment.
 *
 * When the icon is too close to the center for a readable arc, the popup
 * grows in place instead (still no fade).
 *
 * @param from - Launch origin relative to the popup rest center (local px)
 * @param center - Popup rest center in the same space (usually `{x: 0, y: 0}`)
 * @param force - Impact intensity (0-1) shaping arc width and speed
 * @param options - Flight tempo and growth shaping
 * @returns Trajectory arrays covering `0..options.flightEnd` of the timeline
 */
export function sampleArcFlight(
  from: ResolvedPoint,
  center: ResolvedPoint,
  force: number,
  options: ArcFlightOptions,
): TrajectoryArrays {
  const f = clamp01(force)
  const { flightEnd, endScale, scaleGrowthPower, startScale = FLIGHT_START_SCALE } = options
  const dx = center.x - from.x
  const dy = center.y - from.y
  const distance = Math.sqrt(dx * dx + dy * dy)

  const x: number[] = []
  const y: number[] = []
  const times: number[] = []
  const scale: number[] = []
  const opacity: number[] = []

  // Icon effectively at center: grow in place (no fade — a fade reads as broken).
  if (distance < MIN_ARC_DISTANCE) {
    for (let i = 0; i <= ARC_SAMPLES; i++) {
      const t = i / ARC_SAMPLES
      const growthT = 1 - Math.pow(1 - t, scaleGrowthPower)
      x.push(0)
      y.push(0)
      times.push(t * flightEnd)
      scale.push(startScale + (endScale - startScale) * growthT)
      opacity.push(1)
    }
    return { x, y, times, scale, opacity }
  }

  const { cp1, cp2 } = computeArcControlPoints(from, center, f)

  for (let i = 0; i <= ARC_SAMPLES; i++) {
    const linearT = i / ARC_SAMPLES
    // Sampling at uniform time intervals: the speed curve maps each sample's
    // timeline progress directly to its position along the Bezier.
    const curveT = speedCurve(linearT, f)
    x.push(cBezier(curveT, from.x, cp1.x, cp2.x, center.x) - center.x)
    y.push(cBezier(curveT, from.y, cp1.y, cp2.y, center.y) - center.y)
    times.push(linearT * flightEnd)

    const growthT = 1 - Math.pow(1 - linearT, scaleGrowthPower)
    scale.push(startScale + (endScale - startScale) * growthT)
    opacity.push(1)
  }

  return { x, y, times, scale, opacity }
}

/**
 * Close flight shared by all styles: the popup arcs back into the icon,
 * shrinking and vanishing on arrival.
 *
 * Phase 1 (0-10%): anticipation at center — slight scale bump.
 * Phase 2 (10-82%): reverse arc to the icon, accelerating, shrinking.
 * Phase 3 (82-100%): vanish at the icon.
 */
export function computeArcCloseTrajectory(from: ResolvedPoint, center: ResolvedPoint, force: number): TrajectoryArrays {
  const f = clamp01(force)
  const dx = from.x - center.x // direction: center -> icon
  const dy = from.y - center.y
  const distance = Math.sqrt(dx * dx + dy * dy)

  // Icon effectively at center: shrink in place.
  if (distance < MIN_ARC_DISTANCE) {
    return {
      x: [0, 0, 0],
      y: [0, 0, 0],
      times: [0, 0.6, 1],
      scale: [1, 0.5, 0],
      opacity: [1, 0.8, 0],
    }
  }

  // Reverse the arc control points (center -> from)
  const { cp1, cp2 } = computeArcControlPoints(from, center, f)
  const rCp1 = { x: cp2.x, y: cp2.y }
  const rCp2 = { x: cp1.x, y: cp1.y }

  const x: number[] = []
  const y: number[] = []
  const times: number[] = []
  const scale: number[] = []
  const opacity: number[] = []

  // Phase 1: Anticipation at center
  x.push(0)
  y.push(0)
  times.push(0)
  scale.push(1)
  opacity.push(1)

  x.push(0)
  y.push(0)
  times.push(0.1)
  scale.push(1.04)
  opacity.push(1)

  // Phase 2: Reverse arc to the icon
  const flightStart = 0.1
  const flightEnd = 0.82
  const flightSpan = flightEnd - flightStart
  const flightSamples = 16

  for (let i = 1; i <= flightSamples; i++) {
    const t = i / flightSamples
    const tl = flightStart + t * flightSpan

    // Ease-in: accelerates toward the icon (lower power at high force for trackability)
    const easeInPower = 2.0 - f * 0.4
    const curveT = Math.pow(t, easeInPower)

    x.push(cBezier(curveT, center.x, rCp1.x, rCp2.x, from.x) - center.x)
    y.push(cBezier(curveT, center.y, rCp1.y, rCp2.y, from.y) - center.y)
    times.push(tl)

    scale.push(1.0 - 0.88 * curveT)

    const fadeStart = 0.55
    opacity.push(t < fadeStart ? 1 : 1 - ((t - fadeStart) / (1 - fadeStart)) * 0.6)
  }

  // Phase 3: Vanish at the icon
  x.push(dx)
  y.push(dy)
  times.push(0.9)
  scale.push(0.06)
  opacity.push(0.15)

  x.push(dx)
  y.push(dy)
  times.push(1)
  scale.push(0)
  opacity.push(0)

  return { x, y, times, scale, opacity }
}
