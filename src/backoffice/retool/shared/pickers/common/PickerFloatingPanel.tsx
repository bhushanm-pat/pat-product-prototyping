import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@/backoffice/retool/shared/ui'
import styles from './Picker.module.css'

/** Props for the body-portaled picker chrome and positioning layer. */
interface PickerFloatingPanelProps {
  open: boolean
  anchorRef: RefObject<HTMLElement | null>
  title: string
  testId: string
  onDismiss: () => void
  actions: ReactNode
  children: ReactNode
}

/** Pixel coordinate pair used by temporary picker drag offsets. */
interface Point {
  x: number
  y: number
}

/** Absolute document coordinates and viewport-constrained panel dimensions. */
interface AnchoredPosition {
  left: number
  top: number
  maxWidth: number
  maxHeight: number
}

/** Visible rectangle inside the current browser viewport. */
interface VisibleBounds {
  left: number
  top: number
  right: number
  bottom: number
}

/** In-progress pointer drag state for one picker header gesture. */
interface DragSession {
  pointerId: number
  startX: number
  startY: number
  baseX: number
  baseY: number
}

/** Event handlers and state required by the draggable picker header. */
interface PickerDragController {
  offset: Point
  dragging: boolean
  onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void
  onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void
  onPointerUp: (event: ReactPointerEvent<HTMLElement>) => void
}

/** Body-level floating panel for pickers, anchored on open and draggable after. */
export function PickerFloatingPanel(props: PickerFloatingPanelProps): ReactElement {
  const { open, anchorRef, title, testId, onDismiss, actions, children } = props
  const popoverRef = useRef<HTMLDivElement>(null)
  const visibleBounds = useVisibleBounds(open)
  const anchorPosition = useAnchoredPanelPosition(open, anchorRef, popoverRef, visibleBounds)
  const drag = useTemporaryPickerDrag(open)
  const popoverClass = drag.dragging ? `${styles.popover} ${styles.popoverDragging}` : styles.popover
  const popoverStyle = usePanelStyle(anchorPosition, drag.offset)

  useDismissOnEscape(open, onDismiss)
  useDismissOnOutsidePointer(open, anchorRef, popoverRef, onDismiss)
  if (!open) return <></>

  return createPortal(
    <div
      ref={popoverRef}
      className={popoverClass}
      style={popoverStyle}
      data-testid={`${testId}-panel`}
      role='dialog'
      aria-labelledby={`${testId}-title`}
    >
      <div
        className={styles.popoverHeader}
        data-testid={`${testId}-drag-handle`}
        onPointerDown={drag.onPointerDown}
        onPointerMove={drag.onPointerMove}
        onPointerUp={drag.onPointerUp}
        onPointerCancel={drag.onPointerUp}
      >
        <h3 id={`${testId}-title`} className={styles.popoverTitle}>
          {title}
        </h3>
        <Button
          className={styles.popoverClose}
          data-testid={`${testId}-close`}
          variant='ghost'
          size='bare'
          aria-label='Close'
          data-picker-drag-ignore
          onPointerDown={(event) => event.stopPropagation()}
          onClick={onDismiss}
        >
          <span aria-hidden='true'>×</span>
        </Button>
      </div>
      <div className={styles.popoverContent}>{children}</div>
      <div className={styles.popoverActions}>{actions}</div>
    </div>,
    document.body,
  )
}

/** Build inline document-positioned style for the floating picker panel. */
function usePanelStyle(position: AnchoredPosition, offset: Point): CSSProperties {
  return useMemo(
    () => ({
      left: position.left,
      height: position.maxHeight,
      maxWidth: position.maxWidth,
      top: position.top,
      maxHeight: position.maxHeight,
      transform: `translate3d(${String(offset.x)}px, ${String(offset.y)}px, 0)`,
    }),
    [offset.x, offset.y, position.left, position.maxHeight, position.maxWidth, position.top],
  )
}

/** Escape closes the anchored picker and leaves current value unchanged. */
function useDismissOnEscape(open: boolean, onDismiss: () => void): void {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onDismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onDismiss])
}

/** Position a body-portaled picker from its trigger, clamped into viewport bounds. */
function useAnchoredPanelPosition(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
  bounds: VisibleBounds,
): AnchoredPosition {
  const [position, setPosition] = useState<AnchoredPosition>({
    left: 16,
    top: 16,
    maxWidth: 960,
    maxHeight: 430,
  })

  useLayoutEffect(() => {
    if (!open) {
      setPosition({ left: 16, top: 16, maxWidth: 960, maxHeight: 430 })
      return
    }
    const measure = (): void => {
      const anchor = anchorRef.current
      const panel = panelRef.current
      if (anchor === null || panel === null) return

      const padding = 16
      const anchorRect = anchor.getBoundingClientRect()
      const panelRect = panel.getBoundingClientRect()
      const scrollX = window.scrollX
      const scrollY = window.scrollY
      const visibleLeft = bounds.left + scrollX
      const visibleTop = bounds.top + scrollY
      const visibleRight = bounds.right + scrollX
      const visibleBottom = bounds.bottom + scrollY
      const viewportHeight =
        document.documentElement.clientHeight > 0 ? document.documentElement.clientHeight : window.innerHeight
      const maxHeight = Math.min(430, Math.max(320, viewportHeight - padding * 2))
      const maxWidth = Math.max(320, visibleRight - visibleLeft - padding * 2)
      const measuredWidth = panelRect.width > 0 ? panelRect.width : maxWidth
      const panelWidth = Math.min(measuredWidth, maxWidth)
      const maxLeft = Math.max(visibleLeft + padding, visibleRight - panelWidth - padding)
      const minTop = visibleTop + padding
      const maxTop = Math.max(minTop, visibleBottom - maxHeight - padding)
      setPosition({
        left: clamp(anchorRect.left + scrollX, visibleLeft + padding, maxLeft),
        top: clamp(anchorRect.bottom + scrollY, minTop, maxTop),
        maxWidth,
        maxHeight,
      })
    }
    measure()
    const frame = window.requestAnimationFrame(measure)
    return () => window.cancelAnimationFrame(frame)
  }, [anchorRef, bounds, open, panelRef])

  return position
}

/** Visible browser viewport bounds. */
function getVisibleBounds(): VisibleBounds {
  return {
    left: 0,
    top: 0,
    right: window.innerWidth,
    bottom: window.innerHeight,
  }
}

/** Track the current browser viewport while the picker is open. */
function useVisibleBounds(open: boolean): VisibleBounds {
  const [bounds, setBounds] = useState<VisibleBounds>(() => getVisibleBounds())

  useLayoutEffect(() => {
    const update = (): void => setBounds(getVisibleBounds())
    update()
    if (!open) return undefined
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [open])

  return bounds
}

/** Close when pointer starts outside both trigger and body-portaled panel. */
function useDismissOnOutsidePointer(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
  onDismiss: () => void,
): void {
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent): void => {
      if (!(event.target instanceof Node)) return
      const anchor = anchorRef.current
      const panel = panelRef.current
      if (anchor?.contains(event.target) === true) return
      if (panel?.contains(event.target) === true) return
      onDismiss()
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [anchorRef, onDismiss, open, panelRef])
}

/** Drag offset is anchored on every open and intentionally never persisted. */
function useTemporaryPickerDrag(open: boolean): PickerDragController {
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const dragRef = useRef<DragSession | null>(null)

  useLayoutEffect(() => {
    dragRef.current = null
    setOffset({ x: 0, y: 0 })
    setDragging(false)
  }, [open])

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>): void => {
    if (event.button !== 0) return
    if (event.target instanceof Element) {
      const ignored = event.target.closest('button,input,select,textarea,a,[data-picker-drag-ignore]')
      if (ignored !== null) return
    }

    event.preventDefault()
    const handle = event.currentTarget
    if (typeof handle.setPointerCapture === 'function') handle.setPointerCapture(event.pointerId)
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      baseX: offset.x,
      baseY: offset.y,
    }
    setDragging(true)
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>): void => {
    const drag = dragRef.current
    if (drag === null || drag.pointerId !== event.pointerId) return
    setOffset({
      x: drag.baseX + event.clientX - drag.startX,
      y: drag.baseY + event.clientY - drag.startY,
    })
  }

  const onPointerUp = (event: ReactPointerEvent<HTMLElement>): void => {
    const drag = dragRef.current
    if (drag === null || drag.pointerId !== event.pointerId) return
    const handle = event.currentTarget
    if (
      typeof handle.hasPointerCapture === 'function' &&
      handle.hasPointerCapture(event.pointerId) &&
      typeof handle.releasePointerCapture === 'function'
    )
      handle.releasePointerCapture(event.pointerId)
    dragRef.current = null
    setDragging(false)
  }

  return { offset, dragging, onPointerDown, onPointerMove, onPointerUp }
}

/** Clamp a position inside visible viewport bounds. */
function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}
