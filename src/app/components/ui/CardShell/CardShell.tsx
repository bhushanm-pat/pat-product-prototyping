import { cn } from '@/app/utils/cn'
import {
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react'

export interface CardShellMedia {
  /** Media source URL */
  src: string
  /** Media alt text */
  alt: string
  /** Optional fallback media URL for load failures */
  fallbackSrc?: string
  /** Optional inline style for media element */
  style?: CSSProperties
  /** Optional class name for media element */
  className?: string
}

export interface CardShellProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onClick'> {
  /** Main body content rendered below media */
  children: ReactNode
  /** Optional press/click handler; enables keyboard button semantics */
  onPress?: () => void
  /** Optional media displayed at top of card */
  media?: CardShellMedia
  /** Optional full-surface overlay (e.g. dim/ended state) */
  overlay?: ReactNode
  /** Optional badge/content anchored top-left outside surface */
  statusBadge?: ReactNode
  /** Optional badge/content anchored top-right inside surface */
  topRightBadge?: ReactNode
  /** Optional centered floating badge/content over surface */
  floatingBadge?: ReactNode
  /** Style overrides for outer wrapper */
  outerStyle?: CSSProperties
  /** Style overrides for card surface wrapper */
  surfaceStyle?: CSSProperties
  /** Style overrides for body container */
  bodyStyle?: CSSProperties
  /** Style overrides for status badge anchor */
  statusBadgeContainerStyle?: CSSProperties
  /** Style overrides for top-right badge anchor */
  topRightBadgeContainerStyle?: CSSProperties
  /** Style overrides for floating badge anchor */
  floatingBadgeContainerStyle?: CSSProperties
}

const BASE_OUTER_STYLE: CSSProperties = {
  position: 'relative',
}

const BASE_SURFACE_STYLE: CSSProperties = {
  position: 'relative',
  overflow: 'hidden',
}

const BASE_BODY_STYLE: CSSProperties = {
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
}

const BASE_STATUS_BADGE_CONTAINER_STYLE: CSSProperties = {
  position: 'absolute',
  zIndex: 2,
  top: 0,
  left: 0,
}

const BASE_TOP_RIGHT_BADGE_CONTAINER_STYLE: CSSProperties = {
  position: 'absolute',
  zIndex: 2,
  top: 0,
  right: 0,
}

const BASE_FLOATING_BADGE_CONTAINER_STYLE: CSSProperties = {
  position: 'absolute',
  zIndex: 2,
  top: 0,
  left: '50%',
  transform: 'translateX(-50%)',
}

const NESTED_INTERACTIVE_SELECTOR =
  'button, a, input, select, textarea, summary, [role="button"], [role="link"], [role="menuitem"], [role="tab"], [data-cardshell-stop-press]'

function isNestedInteractiveTarget(event: ReactMouseEvent<HTMLDivElement> | ReactKeyboardEvent<HTMLDivElement>) {
  const target = event.target
  if (!(target instanceof Element)) return false

  const interactiveAncestor = target.closest(NESTED_INTERACTIVE_SELECTOR)
  return interactiveAncestor != null && interactiveAncestor !== event.currentTarget
}

/**
 * General-purpose shell for rich, media-first cards with optional overlay badges.
 * Extracted from PlayFame tournament entry cards to enable reuse in other features.
 */
export const CardShell = ({
  ref,
  children,
  onPress,
  media,
  overlay,
  statusBadge,
  topRightBadge,
  floatingBadge,
  className,
  outerStyle,
  surfaceStyle,
  bodyStyle,
  statusBadgeContainerStyle,
  topRightBadgeContainerStyle,
  floatingBadgeContainerStyle,
  ...props
}: CardShellProps & { ref?: React.RefObject<HTMLDivElement | null> }) => {
  const isInteractive = typeof onPress === 'function'

  const handleClick = isInteractive
    ? (event: ReactMouseEvent<HTMLDivElement>) => {
        if (event.defaultPrevented) return
        if (isNestedInteractiveTarget(event)) return
        onPress()
      }
    : undefined

  const handleKeyDown = isInteractive
    ? (event: ReactKeyboardEvent<HTMLDivElement>) => {
        if (event.defaultPrevented) return
        if (event.target !== event.currentTarget) return
        if (isNestedInteractiveTarget(event)) return

        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onPress()
        }
      }
    : undefined

  return (
    <div
      data-testid='card-shell-click'
      ref={ref}
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(className)}
      style={{
        ...BASE_OUTER_STYLE,
        ...outerStyle,
        cursor: isInteractive ? 'pointer' : outerStyle?.cursor,
      }}
      {...props}
    >
      {Boolean(statusBadge) && (
        <div style={{ ...BASE_STATUS_BADGE_CONTAINER_STYLE, ...statusBadgeContainerStyle }}>{statusBadge}</div>
      )}

      <div style={{ ...BASE_SURFACE_STYLE, ...surfaceStyle }}>
        {overlay}

        {media && (
          <img
            src={media.src}
            alt={media.alt}
            className={cn(media.className)}
            style={media.style}
            onError={
              media.fallbackSrc
                ? (event) => {
                    if (event.currentTarget.src !== (media.fallbackSrc ?? '')) {
                      event.currentTarget.src = media.fallbackSrc ?? ''
                    }
                  }
                : undefined
            }
          />
        )}

        {Boolean(topRightBadge) && (
          <div style={{ ...BASE_TOP_RIGHT_BADGE_CONTAINER_STYLE, ...topRightBadgeContainerStyle }}>{topRightBadge}</div>
        )}

        {Boolean(floatingBadge) && (
          <div style={{ ...BASE_FLOATING_BADGE_CONTAINER_STYLE, ...floatingBadgeContainerStyle }}>{floatingBadge}</div>
        )}

        <div style={{ ...BASE_BODY_STYLE, ...bodyStyle }}>{children}</div>
      </div>
    </div>
  )
}

CardShell.displayName = 'CardShell'

export default CardShell
