/**
 * Shared helpers for building extended trajectory arrays (per-axis scale,
 * rotation, and skew channels on top of the basic position/scale/opacity).
 */

import type { ExtendedTrajectoryArrays, TrajectoryArrays } from './types'

/** Extends basic flight arrays with neutral scaleX/scaleY/rotate/skewX channels. */
export function toExtended(flight: TrajectoryArrays): ExtendedTrajectoryArrays {
  const n = flight.times.length
  return {
    ...flight,
    scaleX: new Array<number>(n).fill(1),
    scaleY: new Array<number>(n).fill(1),
    rotate: new Array<number>(n).fill(0),
    skewX: new Array<number>(n).fill(0),
  }
}

/**
 * Projects an along-travel stretch amount onto the screen axes: positive
 * stretches along the travel line and thins the perpendicular; negative is
 * the squash. `ux`/`uy` are the absolute axis shares of the travel direction
 * (|dx| / distance and |dy| / distance).
 */
export function projectStretch(ux: number, uy: number, s: number): { sx: number; sy: number } {
  return {
    sx: 1 + s * ux - (s / 2) * uy,
    sy: 1 + s * uy - (s / 2) * ux,
  }
}

/** Appends one keyframe across every extended channel (skew stays neutral). */
export function pushFrame(
  t: ExtendedTrajectoryArrays,
  px: number,
  py: number,
  tl: number,
  s: number,
  sx: number,
  sy: number,
  rot: number,
  op = 1,
): void {
  t.x.push(px)
  t.y.push(py)
  t.times.push(tl)
  t.scale.push(s)
  t.scaleX.push(sx)
  t.scaleY.push(sy)
  t.rotate.push(rot)
  t.skewX.push(0)
  t.opacity.push(op)
}
