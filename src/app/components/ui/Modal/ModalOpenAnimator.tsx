/**
 * ModalOpenCycle
 *
 * Owns one modal open/close cycle: the backdrop and the content wrapper.
 * Two paths:
 *
 * - Default: the existing behavior — backdrop fade plus the grow/scale content
 *   animation (scale 0.3 -> 1, 200ms). Used whenever no launch origin is
 *   pending, the configured style is 'none', or reduced motion is preferred.
 * - Popup open/close: when a home feature icon click captured a fresh launch
 *   origin and the editor configured a style, the content flies in from the
 *   icon along the style's trajectory (scaling/moving so it visually comes out
 *   of the icon) and flies back into the icon on close. The backdrop holds its
 *   opacity through most of the close flight so the return trip stays visible.
 *   The popup's reveal animation is gated through PopupRevealContext and
 *   triggers at the configured percentage of the open duration.
 *
 * Mounted once per modal open cycle (inside `AnimatePresence`), so the launch
 * session is decided at mount time.
 */

import { m, useReducedMotion, type TargetAndTransition, type Transition } from 'motion/react'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEventHandler,
  type MouseEventHandler,
  type ReactNode,
  type RefObject,
} from 'react'

import {
  buildOpenKeyframes,
  TRANSFORM_REST_TARGET,
  type AnimatedPopupOpenStyle,
} from '@/app/animations/popupOpen/buildKeyframes'
import { prepareGhostCloseFlight } from '@/app/animations/popupOpen/ghostCloseFlight'
import { PopupRevealContext } from '@/app/animations/popupOpen/PopupRevealContext'
import type { ResolvedPoint } from '@/app/animations/popupOpen/types'
import { usePopupOpenAnimationStore } from '@/app/stores/core/usePopupOpenAnimationStore'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import './ModalOpenAnimator.css'

/* -----------------------------------------------------------------------------
 * Default animation variants (matching native PlayFame: scale 0.3 -> 1, 200ms)
 * -------------------------------------------------------------------------- */

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
}

const defaultContentVariants = {
  hidden: {
    opacity: 0,
    scale: 0.3,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.2,
      ease: 'easeInOut' as const,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.3,
    transition: {
      duration: 0.2,
      ease: 'easeInOut' as const,
    },
  },
}

/* -----------------------------------------------------------------------------
 * Launch session
 * -------------------------------------------------------------------------- */

interface OpenSession {
  style: AnimatedPopupOpenStyle
  intensity: number
  durationMs: number
  contentRevealAt: number
  /** Launch origin in viewport coordinates. */
  origin: ResolvedPoint
}

/** Pure read — safe under StrictMode double-invoked initializers. */
function peekOpenSession(): OpenSession | null {
  const state = usePopupOpenAnimationStore.getState()
  if (state.style === 'none') return null
  const origin = state.getFreshOrigin()
  if (!origin) return null
  return {
    style: state.style,
    intensity: state.intensity,
    durationMs: state.durationMs,
    contentRevealAt: state.contentRevealAt,
    origin,
  }
}

interface Geometry {
  /** Launch origin relative to the popup's rest center, in local (unscaled) px. */
  from: ResolvedPoint
}

const LOCAL_CENTER: ResolvedPoint = { x: 0, y: 0 }

type Phase = 'measuring' | 'opening' | 'open'

/* -----------------------------------------------------------------------------
 * Animated content path
 * -------------------------------------------------------------------------- */

interface AnimatedContentProps {
  session: OpenSession
  className?: string
  children: ReactNode
}

function AnimatedModalContent({ session, className, children }: AnimatedContentProps) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>('measuring')
  const [geometry, setGeometry] = useState<Geometry | null>(null)
  const [contentRevealed, setContentRevealed] = useState(false)
  const { clearTimeouts: clearRevealTimer, scheduleTimeout: scheduleRevealTimer } = useTimeoutRegistry()
  const { clearTimeouts: clearBackstopTimer, scheduleTimeout: scheduleBackstopTimer } = useTimeoutRegistry()

  // Latest node/geometry snapshot for the close ghost flight.
  const ghostStateRef = useRef<{ node: HTMLElement | null; geometry: Geometry | null; reachedOpening: boolean }>({
    node: null,
    geometry: null,
    reachedOpening: false,
  })
  // A close spawns exactly one ghost, whether it starts via exit or unmount.
  const ghostSpawnedRef = useRef(false)

  // The origin is single-use: clear it so later popups don't launch from a stale point.
  useEffect(() => {
    usePopupOpenAnimationStore.getState().clearOrigin()
  }, [])

  /** Captures the ghost while the node is still connected. Null when nothing to fly. */
  const prepareGhost = useCallback(() => {
    if (ghostSpawnedRef.current) return null
    const { node, geometry: geo, reachedOpening } = ghostStateRef.current
    if (!node || !geo || !reachedOpening) return null
    const host = node.closest('[data-app-portal]')
    if (!(host instanceof HTMLElement)) return null
    return prepareGhostCloseFlight({
      sourceNode: node,
      host,
      style: session.style,
      intensity: session.intensity,
      durationMs: session.durationMs,
      from: geo.from,
    })
  }, [session])

  // Close flight, fallback path: hosts that unmount the dialog synchronously
  // never play an exit animation. Capture a clone during layout cleanup (node
  // still connected) and fly it back into the icon once the unmount turns out
  // to be real (StrictMode probe unmounts leave the node connected).
  useLayoutEffect(() => {
    return () => {
      const node = ghostStateRef.current.node
      const commitGhostFlight = prepareGhost()
      if (!commitGhostFlight || !node) return
      queueMicrotask(() => {
        if (node.isConnected || ghostSpawnedRef.current) return
        ghostSpawnedRef.current = true
        commitGhostFlight()
      })
    }
  }, [prepareGhost])

  // Measure the content's rest position before any transform is applied.
  // The mock phone viewport is CSS-scaled, so viewport deltas are converted
  // into local px via the measured scale factor.
  useLayoutEffect(() => {
    const el = contentRef.current
    if (!el) {
      setPhase('open')
      setContentRevealed(true)
      return
    }
    const rect = el.getBoundingClientRect()
    const scale = el.offsetWidth > 0 && rect.width > 0 ? rect.width / el.offsetWidth : 1
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    const nextGeometry: Geometry = {
      from: {
        x: (session.origin.x - centerX) / scale,
        y: (session.origin.y - centerY) / scale,
      },
    }
    ghostStateRef.current = { node: el, geometry: nextGeometry, reachedOpening: true }
    setGeometry(nextGeometry)
    setPhase('opening')
  }, [session])

  // Reveal trigger: fires at contentRevealAt% of the open duration.
  useEffect(() => {
    if (phase !== 'opening') return
    const revealDelayMs = Math.round((session.durationMs * Math.max(0, Math.min(100, session.contentRevealAt))) / 100)
    clearRevealTimer()
    scheduleRevealTimer(() => {
      setContentRevealed(true)
    }, revealDelayMs)
    return () => {
      clearRevealTimer()
    }
  }, [phase, session, clearRevealTimer, scheduleRevealTimer])

  // Backstop: if Motion's completion callback never fires (e.g. interrupted),
  // settle into the open phase right after the flight should have ended.
  useEffect(() => {
    if (phase !== 'opening') return
    clearBackstopTimer()
    scheduleBackstopTimer(() => {
      setPhase('open')
      setContentRevealed(true)
    }, session.durationMs + 80)
    return () => {
      clearBackstopTimer()
    }
  }, [phase, session, clearBackstopTimer, scheduleBackstopTimer])

  const openKeyframes = useMemo(() => {
    if (!geometry) return null
    return buildOpenKeyframes(session.style, geometry.from, LOCAL_CENTER, session.intensity)
  }, [session, geometry])

  // While measuring, no `animate` target is set at all: scheduling one (even a
  // no-op) would fire onAnimationComplete and snap the flight to its end state.
  const animate: TargetAndTransition | undefined = useMemo(() => {
    if (phase === 'measuring' || !openKeyframes) return undefined
    if (phase === 'opening') return { ...openKeyframes.values }
    return { ...TRANSFORM_REST_TARGET }
  }, [phase, openKeyframes])

  const transition: Transition = useMemo(() => {
    if (phase === 'opening' && openKeyframes) {
      return { duration: session.durationMs / 1000, times: openKeyframes.times, ease: 'linear' }
    }
    return { duration: 0 }
  }, [phase, openKeyframes, session])

  const handleAnimationComplete = () => {
    if (phase !== 'opening') return
    setPhase('open')
    setContentRevealed(true)
  }

  // Stable exit target so onAnimationStart can recognize the close beginning.
  const exitTarget: TargetAndTransition = useMemo(() => ({ opacity: 0, transition: { duration: 0.01 } }), [])

  // Gate-driven reveal: the configured reveal point controls the timing.
  const revealGate = useMemo(() => ({ revealed: contentRevealed, gateDriven: true }), [contentRevealed])

  // Close flight, primary path: when the Modal stays mounted (store-driven
  // dialogs like the lottery), AnimatePresence plays exits before unmounting —
  // waiting for unmount would show a hide -> gap -> ghost flicker. Spawn the
  // ghost the instant the exit starts, while the live popup is still visible.
  const handleAnimationStart = (definition: unknown) => {
    const isExit =
      definition === exitTarget ||
      (typeof definition === 'object' && definition !== null && (definition as TargetAndTransition).opacity === 0)
    if (!isExit) return
    const commitGhostFlight = prepareGhost()
    if (!commitGhostFlight) return
    ghostSpawnedRef.current = true
    commitGhostFlight()
  }

  return (
    <m.div
      ref={contentRef}
      data-popup-open-style={session.style}
      data-popup-open-phase={phase}
      data-popup-content-revealed={contentRevealed ? 'true' : 'false'}
      className={className}
      initial={{ opacity: 0 }}
      animate={animate}
      // The visible close is the ghost flight; the live element just
      // disappears so the two never show at the same time.
      exit={exitTarget}
      transition={transition}
      onAnimationStart={handleAnimationStart}
      onAnimationComplete={handleAnimationComplete}
    >
      {/* Flight surface: keeps the flying popup visible while its reveal-gated
          content is still hidden (the reference's pf-mo-box card). Fades out
          as the content reveal starts. */}
      <m.div
        aria-hidden='true'
        className='popup-open-flight-surface'
        initial={{ opacity: 1 }}
        animate={{ opacity: contentRevealed ? 0 : 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      />
      <PopupRevealContext value={revealGate}>{children}</PopupRevealContext>
    </m.div>
  )
}

/* -----------------------------------------------------------------------------
 * ModalOpenCycle
 * -------------------------------------------------------------------------- */

interface ModalOpenCycleProps {
  /** Ref to the backdrop container (focus trap + key handling). */
  containerRef: RefObject<HTMLDivElement | null>
  /** Full backdrop class string (positioning, scroll, background, overrides). */
  backdropClassName: string
  zIndex: number
  onBackdropClick: MouseEventHandler<HTMLDivElement>
  onKeyDown: KeyboardEventHandler<HTMLDivElement>
  /** Classes for the content wrapper (size preset, pointer events). */
  contentClassName?: string
  children: ReactNode
}

/**
 * Renders one modal open/close cycle: backdrop plus content, with either the
 * default grow/scale animation or the configured popup open/close animation
 * launching from (and returning into) the last clicked home feature icon.
 *
 * @returns The modal backdrop and animated content wrapper
 */
export function ModalOpenCycle({
  containerRef,
  backdropClassName,
  zIndex,
  onBackdropClick,
  onKeyDown,
  contentClassName,
  children,
}: ModalOpenCycleProps) {
  const reducedMotion = useReducedMotion() === true
  const [session] = useState<OpenSession | null>(() => (reducedMotion ? null : peekOpenSession()))

  // Session path: the backdrop must get out of the way fast on close — the
  // unmount spawns the ghost close flight, and AnimatePresence delays the
  // unmount until every exit animation finishes.
  const backdropMotionProps = session
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0, transition: { duration: 0.15 } },
        transition: { duration: 0.12 },
      }
    : {
        variants: backdropVariants,
        initial: 'hidden' as const,
        animate: 'visible' as const,
        exit: 'exit' as const,
      }

  return (
    <m.div
      data-testid='modal-backdrop-click'
      ref={containerRef}
      role='dialog'
      aria-modal='true'
      className={backdropClassName}
      style={{ zIndex }}
      {...backdropMotionProps}
      onClick={onBackdropClick}
      onKeyDown={onKeyDown}
    >
      {/*
        Inner wrapper for centering: min-h-full ensures it fills viewport,
        flex centers content. When content is taller, wrapper grows and scrolls normally.
        w-full ensures children can use width: 100% properly.
      */}
      <div className='min-h-full w-full flex items-center justify-center py-4'>
        {session ? (
          <AnimatedModalContent session={session} className={contentClassName}>
            {children}
          </AnimatedModalContent>
        ) : (
          <m.div
            className={contentClassName}
            variants={defaultContentVariants}
            initial='hidden'
            animate='visible'
            exit='exit'
          >
            {/* No provider: the context default is revealed / not gate driven. */}
            {children}
          </m.div>
        )}
      </div>
    </m.div>
  )
}
