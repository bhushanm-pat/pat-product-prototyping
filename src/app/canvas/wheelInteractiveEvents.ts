import type { WheelInteractiveHandlers } from './types'
import type { InteractiveAnimationControls } from './wheelInteractiveHelpers'

interface WheelInteractionEventContext {
  node: HTMLCanvasElement
  metrics: {
    paddingTop: number
    button: { outerR: number }
  }
  canvasParams: { dpr: number }
  isTouchDevice: () => boolean
  isPointInCircle: (x: number, y: number, x0: number, y0: number, r: number) => boolean
  createAnimation: (params: WheelInteractiveHandlers) => InteractiveAnimationControls
  setCleanUpObserver: (cb: () => void) => void
}

/**
 * Wires click, hover, visibility, and cleanup events for the interactive wheel.
 *
 * @returns Nothing; registered listeners are cleaned up through the base observer.
 */
export function wireWheelInteractionEvents(
  context: WheelInteractionEventContext,
  params: WheelInteractiveHandlers,
): void {
  const { node, metrics, canvasParams, isPointInCircle, isTouchDevice } = context
  const animation = context.createAnimation(params)
  const buttonOuterR = metrics.button.outerR / canvasParams.dpr
  const paddingTop = metrics.paddingTop / canvasParams.dpr

  const isCursorOverButton = (eventPayload: { clientX: number; clientY: number; target: HTMLCanvasElement }) => {
    const { clientX, clientY, target } = eventPayload
    const { top, left, height, width } = target.getBoundingClientRect()
    const { x0, y0 } = { x0: left + width / 2, y0: top + height / 2 + paddingTop / 2 }

    return isPointInCircle(clientX, clientY, x0, y0, buttonOuterR)
  }

  const onClick = (event: MouseEvent) => {
    const { clientX, clientY, target: rawTarget } = event
    const target = rawTarget as HTMLCanvasElement

    if (isCursorOverButton({ clientX, clientY, target })) {
      animation.start()
      removeInteractionListeners()
    }
  }

  const onMouseMove = (event: MouseEvent) => {
    const { clientX, clientY, target: rawTarget } = event
    const target = rawTarget as HTMLCanvasElement

    target.style.cursor = isCursorOverButton({ clientX, clientY, target }) ? 'pointer' : ''
  }

  function removeInteractionListeners() {
    node.removeEventListener('click', onClick)
    node.removeEventListener('mousemove', onMouseMove)
    node.style.cursor = ''
  }

  node.addEventListener('click', onClick)

  if (!isTouchDevice()) {
    node.addEventListener('mousemove', onMouseMove)
  }

  const visibilityChangeListener = () => {
    if (document.hidden) {
      animation.onLeaveTab()
    } else {
      animation.onFocusTab()
    }
  }
  document.addEventListener('visibilitychange', visibilityChangeListener)

  context.setCleanUpObserver(() => {
    animation.cleanUp()
    removeInteractionListeners()
    document.removeEventListener('visibilitychange', visibilityChangeListener)
  })
}
