/**
 * Ghost close flight.
 *
 * Popup hosts unmount their dialogs synchronously on close (store flips,
 * navigation, internal close buttons), so an AnimatePresence exit can never
 * play the return trajectory. Instead, when an animated popup unmounts we
 * clone its DOM, append the clone to the app portal, and fly it back into the
 * launch icon with a Web Animations API keyframe animation — the same close
 * trajectories the reference modal-open animations use.
 */

import { buildCloseKeyframes, type AnimatedPopupOpenStyle } from './buildKeyframes'
import { CLOSE_DURATION_RATIO, type ResolvedPoint } from './types'

interface GhostCloseFlightOptions {
  /** The popup content element to clone (must still be connected). */
  sourceNode: HTMLElement
  /** The element to append the ghost to (the app portal root). */
  host: HTMLElement
  /** Popup open style — selects the close trajectory (also recorded on the ghost). */
  style: AnimatedPopupOpenStyle
  /** Impact intensity (0-1). */
  intensity: number
  /** Open duration in ms; the close flight plays at 70% of it. */
  durationMs: number
  /** Launch origin relative to the popup center, in local (unscaled) px. */
  from: ResolvedPoint
}

const LOCAL_CENTER: ResolvedPoint = { x: 0, y: 0 }

function composeTransform(values: Record<string, number[]>, i: number): string {
  const x = values.x?.[i] ?? 0
  const y = values.y?.[i] ?? 0
  const scale = values.scale?.[i] ?? 1
  const scaleX = values.scaleX?.[i] ?? 1
  const scaleY = values.scaleY?.[i] ?? 1
  const rotate = values.rotate?.[i] ?? 0
  const skewX = values.skewX?.[i] ?? 0
  return (
    `translate(${String(x)}px, ${String(y)}px) ` +
    `scale(${String(scale)}) scale(${String(scaleX)}, ${String(scaleY)}) ` +
    `rotate(${String(rotate)}deg) skewX(${String(skewX)}deg)`
  )
}

/**
 * Prepares a ghost close flight for a popup that is about to unmount.
 *
 * Capturing (rect + DOM clone) happens synchronously while the source node is
 * still connected; the returned commit callback appends the ghost and starts
 * the flight. Callers defer the commit until they know the unmount was real
 * (e.g. a microtask later, checking the source node is disconnected) so
 * StrictMode probe unmounts never spawn ghosts. Self-cleaning: the ghost is
 * removed when the animation finishes or is cancelled.
 *
 * @param options - Source node, host, style, tuning, and launch geometry
 * @returns Commit callback that launches the flight, or null when not animatable
 */
export function prepareGhostCloseFlight(options: GhostCloseFlightOptions): (() => void) | null {
  const { sourceNode, host, style, intensity, durationMs, from } = options
  if (typeof sourceNode.animate !== 'function') return null

  const sourceRect = sourceNode.getBoundingClientRect()
  const hostRect = host.getBoundingClientRect()
  if (sourceRect.width === 0 || sourceRect.height === 0) return null

  // The mock phone viewport is CSS-scaled; convert viewport px to local px.
  const scale = host.offsetWidth > 0 && hostRect.width > 0 ? hostRect.width / host.offsetWidth : 1

  const ghost = sourceNode.cloneNode(true) as HTMLElement
  ghost.setAttribute('aria-hidden', 'true')
  ghost.setAttribute('data-popup-close-ghost', style)
  ghost.removeAttribute('data-popup-open-style')
  ghost.style.position = 'absolute'
  ghost.style.insetInlineStart = `${String((sourceRect.left - hostRect.left) / scale)}px`
  ghost.style.insetBlockStart = `${String((sourceRect.top - hostRect.top) / scale)}px`
  ghost.style.width = `${String(sourceRect.width / scale)}px`
  ghost.style.height = `${String(sourceRect.height / scale)}px`
  ghost.style.margin = '0'
  ghost.style.pointerEvents = 'none'
  ghost.style.zIndex = '120'
  ghost.style.transform = 'none'
  ghost.style.transformOrigin = '50% 50%'

  const kf = buildCloseKeyframes(style, from, LOCAL_CENTER, intensity)
  const keyframes: Keyframe[] = kf.times.map((t, i) => ({
    offset: t,
    opacity: kf.values.opacity?.[i] ?? 1,
    transform: composeTransform(kf.values, i),
  }))

  return () => {
    host.appendChild(ghost)
    const animation = ghost.animate(keyframes, {
      duration: durationMs * CLOSE_DURATION_RATIO,
      easing: 'linear',
      fill: 'forwards',
    })
    const removeGhost = () => {
      ghost.remove()
    }
    animation.onfinish = removeGhost
    animation.oncancel = removeGhost
  }
}
