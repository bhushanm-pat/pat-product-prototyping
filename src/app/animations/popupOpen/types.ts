/**
 * Popup open/close animation types and shared helpers.
 *
 * Popups launched from a home feature icon fly from the icon to screen center
 * using a trajectory keyed by style and intensity. Trajectories are expressed
 * as parallel keyframe arrays (Motion `animate` + `times`), adapted from the
 * animations project modal-open reference.
 */

/** Available popup open/close animation styles. */
export type PopupOpenStyle = 'none' | 'fly-in' | 'bubble-pop' | 'slam-down' | 'slingshot' | 'card-deal' | 'charge-burst'

/** Resolved pixel coordinates within a coordinate space. */
export interface ResolvedPoint {
  x: number
  y: number
}

/** Parallel arrays defining a trajectory: position, timing, scale, and opacity keyframes. */
export interface TrajectoryArrays {
  x: number[]
  y: number[]
  times: number[]
  scale: number[]
  opacity: number[]
}

/** Extended trajectory with per-axis scale, rotation, and skew. */
export interface ExtendedTrajectoryArrays extends TrajectoryArrays {
  scaleX: number[]
  scaleY: number[]
  rotate: number[]
  skewX: number[]
}

/** Default popup open/close animation style. */
export const DEFAULT_POPUP_OPEN_STYLE: PopupOpenStyle = 'fly-in'

/** Default open animation intensity (0-1). */
export const DEFAULT_POPUP_OPEN_INTENSITY = 0.02

/** Default open animation duration in ms. */
export const DEFAULT_POPUP_OPEN_DURATION_MS = 1200

/**
 * Default content reveal trigger, percent of open duration (0-100).
 * Zero reveals content as soon as the launch animation begins.
 */
export const DEFAULT_POPUP_CONTENT_REVEAL_AT = 0

/** Minimum distance (px) from center to use a spatial trajectory. Below this, falls back to scale-pop. */
export const MIN_ARC_DISTANCE = 30

/** Close animations play at this ratio of the open duration. */
export const CLOSE_DURATION_RATIO = 0.7

/** Clamps a value into the [0, 1] range. */
export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}
