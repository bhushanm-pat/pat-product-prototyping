/**
 * Builds Motion-ready keyframe sets for each popup open/close style.
 *
 * A keyframe set maps animatable properties to parallel value arrays sharing
 * one normalized `times` array, suitable for `animate={{...values}}` plus
 * `transition={{ duration, times, ease: 'linear' }}`.
 */

import { computeArcCloseTrajectory } from './arcFlight'
import { computeArcTrajectory } from './flyInTrajectory'
import { computeBubblePopTrajectory } from './bubblePopTrajectory'
import { computeSlamDownTrajectory } from './slamDownTrajectory'
import { computeCardDealCloseTrajectory, computeCardDealTrajectory } from './cardDealTrajectory'
import { computeChargeBurstCloseTrajectory, computeChargeBurstTrajectory } from './chargeBurstTrajectory'
import { computeSlingshotCloseTrajectory, computeSlingshotTrajectory } from './slingshotTrajectory'
import type { ExtendedTrajectoryArrays, PopupOpenStyle, ResolvedPoint, TrajectoryArrays } from './types'

/** An animated (non-'none') popup open style. */
export type AnimatedPopupOpenStyle = Exclude<PopupOpenStyle, 'none'>

/** Keyframe values per property plus the shared normalized times array. */
export interface PopupKeyframeSet {
  values: Record<string, number[]>
  times: number[]
}

/** The resting target a popup settles at after the open animation. */
export const TRANSFORM_REST_TARGET = {
  x: 0,
  y: 0,
  scale: 1,
  scaleX: 1,
  scaleY: 1,
  rotate: 0,
  skewX: 0,
  opacity: 1,
} as const

function fromBasic(traj: TrajectoryArrays): PopupKeyframeSet {
  return {
    values: { x: traj.x, y: traj.y, scale: traj.scale, opacity: traj.opacity },
    times: traj.times,
  }
}

function fromExtended(traj: ExtendedTrajectoryArrays): PopupKeyframeSet {
  return {
    values: {
      x: traj.x,
      y: traj.y,
      scale: traj.scale,
      scaleX: traj.scaleX,
      scaleY: traj.scaleY,
      rotate: traj.rotate,
      skewX: traj.skewX,
      opacity: traj.opacity,
    },
    times: traj.times,
  }
}

/**
 * Builds the OPEN keyframe set for a style: the popup flies out of the icon
 * into the center and lands with the style's character.
 *
 * @param style - Animated popup open style
 * @param from - Launch origin in the popup's local coordinate space
 * @param center - Popup rest center in the same space (usually `{x: 0, y: 0}`)
 * @param force - Impact intensity (0-1)
 * @returns Keyframe set driving the popup from the icon to rest
 */
export function buildOpenKeyframes(
  style: AnimatedPopupOpenStyle,
  from: ResolvedPoint,
  center: ResolvedPoint,
  force: number,
): PopupKeyframeSet {
  switch (style) {
    case 'fly-in':
      return fromBasic(computeArcTrajectory(from, center, force))
    case 'bubble-pop':
      return fromExtended(computeBubblePopTrajectory(from, center, force))
    case 'slam-down':
      return fromExtended(computeSlamDownTrajectory(from, center, force))
    case 'slingshot':
      return fromExtended(computeSlingshotTrajectory(from, center, force))
    case 'card-deal':
      return fromExtended(computeCardDealTrajectory(from, center, force))
    case 'charge-burst':
      return fromExtended(computeChargeBurstTrajectory(from, center, force))
  }
}

/**
 * Builds the CLOSE keyframe set: the popup flies back into the icon along
 * the reverse arc, shrinking and vanishing on arrival. Most styles share the
 * arc close; slingshot whips back with its own anticipation and absorb, and
 * card-deal is swept back up and tucked into the icon.
 *
 * @param style - Animated popup open style
 * @param from - Launch origin in the popup's local coordinate space
 * @param center - Popup rest center in the same space (usually `{x: 0, y: 0}`)
 * @param force - Impact intensity (0-1)
 * @returns Keyframe set driving the popup from rest back into the icon
 */
export function buildCloseKeyframes(
  style: AnimatedPopupOpenStyle,
  from: ResolvedPoint,
  center: ResolvedPoint,
  force: number,
): PopupKeyframeSet {
  switch (style) {
    case 'slingshot':
      return fromExtended(computeSlingshotCloseTrajectory(from, center, force))
    case 'card-deal':
      return fromExtended(computeCardDealCloseTrajectory(from, center, force))
    case 'charge-burst':
      return fromExtended(computeChargeBurstCloseTrajectory(from, center, force))
    default:
      return fromBasic(computeArcCloseTrajectory(from, center, force))
  }
}
