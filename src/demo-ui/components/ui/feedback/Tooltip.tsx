import React, { useState, useRef, useEffect, useId } from 'react'
import { m, AnimatePresence } from 'motion/react'
import { createPortal } from 'react-dom'
import { cloneElementWithProps } from '@/demo-ui/components/ui/cloneElementWithProps'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { sx } from '@/shared/utils/sx'

export interface TooltipProps {
  content: string | React.ReactNode
  children: React.ReactNode
  position?: 'top' | 'bottom' | 'left' | 'right'
  delay?: number
  className?: string
}

interface TooltipTriggerProps {
  'aria-describedby'?: string
  className?: string
  onBlur?: (event: React.FocusEvent<HTMLElement>) => void
  onFocus?: (event: React.FocusEvent<HTMLElement>) => void
  onKeyDown?: (event: React.KeyboardEvent<HTMLElement>) => void
  onMouseEnter?: (event: React.MouseEvent<HTMLElement>) => void
  onMouseLeave?: (event: React.MouseEvent<HTMLElement>) => void
  ref?: React.Ref<HTMLElement>
}

type TooltipPosition = NonNullable<TooltipProps['position']>

const TOOLTIP_OFFSET = 8
const VIEWPORT_PADDING = 8

/**
 * Renders the Tooltip mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  position = 'top',
  delay = 300,
  className = '',
}) => {
  const [isVisible, setIsVisible] = useState(false)
  const [coords, setCoords] = useState({ x: 0, y: 0 })
  const [portalTarget, setPortalTarget] = useState<Element | null>(null)
  const [resolvedPosition, setResolvedPosition] = useState<TooltipPosition>(position)
  const tooltipId = useId()
  const { clearTimeouts: clearShowTimer, scheduleTimeout: scheduleShowTimer } = useTimeoutRegistry()
  const triggerRef = useRef<HTMLElement | null>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)

  const showTooltip = () => {
    clearShowTimer()
    if (typeof document !== 'undefined') {
      setPortalTarget(triggerRef.current?.closest('[data-demo-ui]') ?? document.body)
    }

    scheduleShowTimer(() => {
      setIsVisible(true)
    }, delay)
  }

  const hideTooltip = () => {
    clearShowTimer()
    setIsVisible(false)
  }

  const hideTooltipOnEscape = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') hideTooltip()
  }

  useEffect(() => {
    if (isVisible && triggerRef.current && tooltipRef.current) {
      const triggerRect = triggerRef.current.getBoundingClientRect()
      const tooltipRect = tooltipRef.current.getBoundingClientRect()
      const nextPosition = resolveTooltipPosition(position, triggerRect, tooltipRect)
      const nextCoords = tooltipCoordinates(nextPosition, triggerRect, tooltipRect)

      setResolvedPosition(nextPosition)
      setCoords({
        x: clampToViewport(nextCoords.x, tooltipRect.width, window.innerWidth),
        y: clampToViewport(nextCoords.y, tooltipRect.height, window.innerHeight),
      })
    }
  }, [isVisible, position])

  const trigger = renderTooltipTrigger({
    children,
    className,
    hideTooltip,
    hideTooltipOnEscape,
    isVisible,
    showTooltip,
    tooltipId,
    triggerRef,
  })
  const activePortalTarget = portalTarget ?? (typeof document === 'undefined' ? null : document.body)

  return (
    <>
      {trigger}
      {activePortalTarget !== null &&
        createPortal(
          <AnimatePresence>
            {isVisible && (
              <m.div
                ref={tooltipRef}
                id={tooltipId}
                initial={{ opacity: 0, scale: 0.9, y: resolvedPosition === 'top' ? 4 : -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                className='fixed z-[100] px-3 py-1.5 text-[11px] font-medium text-text-primary glass-panel-dark border border-border-default rounded-lg shadow-lg pointer-events-none max-w-xs break-words tracking-wide'
                style={sx({
                  left: `${String(coords.x)}px`,
                  top: `${String(coords.y)}px`,
                  textShadow: '0 1px 2px var(--bg-overlay)',
                })}
                role='tooltip'
              >
                {content}
              </m.div>
            )}
          </AnimatePresence>,
          activePortalTarget,
        )}
    </>
  )
}

function resolveTooltipPosition(
  position: TooltipPosition,
  triggerRect: DOMRect,
  tooltipRect: DOMRect,
): TooltipPosition {
  const hasTopSpace = triggerRect.top - tooltipRect.height - TOOLTIP_OFFSET >= VIEWPORT_PADDING
  const hasBottomSpace =
    triggerRect.bottom + tooltipRect.height + TOOLTIP_OFFSET <= window.innerHeight - VIEWPORT_PADDING
  const hasLeftSpace = triggerRect.left - tooltipRect.width - TOOLTIP_OFFSET >= VIEWPORT_PADDING
  const hasRightSpace = triggerRect.right + tooltipRect.width + TOOLTIP_OFFSET <= window.innerWidth - VIEWPORT_PADDING

  if (position === 'top' && !hasTopSpace && hasBottomSpace) return 'bottom'
  if (position === 'bottom' && !hasBottomSpace && hasTopSpace) return 'top'
  if (position === 'left' && !hasLeftSpace && hasRightSpace) return 'right'
  if (position === 'right' && !hasRightSpace && hasLeftSpace) return 'left'

  return position
}

function tooltipCoordinates(position: TooltipPosition, triggerRect: DOMRect, tooltipRect: DOMRect) {
  switch (position) {
    case 'top':
      return {
        x: triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2,
        y: triggerRect.top - tooltipRect.height - TOOLTIP_OFFSET,
      }
    case 'bottom':
      return {
        x: triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2,
        y: triggerRect.bottom + TOOLTIP_OFFSET,
      }
    case 'left':
      return {
        x: triggerRect.left - tooltipRect.width - TOOLTIP_OFFSET,
        y: triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2,
      }
    case 'right':
      return {
        x: triggerRect.right + TOOLTIP_OFFSET,
        y: triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2,
      }
  }
}

function clampToViewport(value: number, size: number, viewportSize: number): number {
  const max = Math.max(VIEWPORT_PADDING, viewportSize - size - VIEWPORT_PADDING)
  return Math.max(VIEWPORT_PADDING, Math.min(max, value))
}

function renderTooltipTrigger({
  children,
  className,
  hideTooltip,
  hideTooltipOnEscape,
  isVisible,
  showTooltip,
  tooltipId,
  triggerRef,
}: {
  children: React.ReactNode
  className: string
  hideTooltip: () => void
  hideTooltipOnEscape: (event: React.KeyboardEvent<HTMLElement>) => void
  isVisible: boolean
  showTooltip: () => void
  tooltipId: string
  triggerRef: React.RefObject<HTMLElement | null>
}) {
  if (React.isValidElement<TooltipTriggerProps>(children)) {
    const describedBy = [children.props['aria-describedby'], isVisible ? tooltipId : undefined]
      .filter(isDefined)
      .join(' ')
    const mergedClassName = [children.props.className, className].filter(isNonEmptyString).join(' ')
    return cloneElementWithProps(children, {
      'aria-describedby': describedBy.length > 0 ? describedBy : undefined,
      className: mergedClassName.length > 0 ? mergedClassName : children.props.className,
      onBlur: chainEvent(children.props.onBlur, hideTooltip),
      onFocus: chainEvent(children.props.onFocus, showTooltip),
      onKeyDown: chainEvent(children.props.onKeyDown, hideTooltipOnEscape),
      onMouseEnter: chainEvent(children.props.onMouseEnter, showTooltip),
      onMouseLeave: chainEvent(children.props.onMouseLeave, hideTooltip),
      ref: (node: HTMLElement | null) => {
        triggerRef.current = node
        assignRef(children.props.ref, node)
      },
    })
  }

  return (
    <div
      ref={triggerRef as React.RefObject<HTMLDivElement>}
      className={`relative inline-block ${className}`}
      onBlur={hideTooltip}
      onFocus={showTooltip}
      onKeyDown={hideTooltipOnEscape}
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
    >
      {children}
    </div>
  )
}

function chainEvent<E>(first: ((event: E) => void) | undefined, second: (event: E) => void) {
  return (event: E) => {
    first?.(event)
    second(event)
  }
}

function assignRef(ref: React.Ref<HTMLElement> | undefined, node: HTMLElement | null): void {
  if (typeof ref === 'function') {
    ref(node)
    return
  }
  if (ref !== null && ref !== undefined) {
    ref.current = node
  }
}

function isDefined(value: string | undefined): value is string {
  return value !== undefined
}

function isNonEmptyString(value: string | undefined): value is string {
  return value !== undefined && value.length > 0
}
