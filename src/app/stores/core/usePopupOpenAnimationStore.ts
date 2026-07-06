import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import {
  DEFAULT_POPUP_CONTENT_REVEAL_AT,
  DEFAULT_POPUP_OPEN_DURATION_MS,
  DEFAULT_POPUP_OPEN_INTENSITY,
  DEFAULT_POPUP_OPEN_STYLE,
  clamp01,
  type PopupOpenStyle,
  type ResolvedPoint,
} from '@/app/animations/popupOpen/types'
import type { PopupOpenIntensityGroup } from '@/app/animations/popupOpen/popupOpenPresets'

/**
 * Origins older than this are considered stale and ignored. Guards against a
 * popup opened by another trigger (auto placement, nav) flying from an icon
 * the user clicked much earlier.
 */
const ORIGIN_FRESHNESS_MS = 2000

/** A captured launch origin in viewport coordinates. */
interface CapturedOrigin extends ResolvedPoint {
  capturedAt: number
}

interface PopupOpenAnimationState {
  /** Selected popup open/close animation style. 'none' keeps the default modal animation. */
  style: PopupOpenStyle
  /** Landing impact intensity (0-1). */
  intensity: number
  /** Open animation duration in ms. Close plays at 70% of this. */
  durationMs: number
  /** When to trigger the popup's reveal animation, percent of open duration (0-100). */
  contentRevealAt: number
  /** Launch origin captured from the last home feature icon click (viewport coords). */
  origin: CapturedOrigin | null
}

interface PopupOpenAnimationActions {
  setStyle: (style: PopupOpenStyle) => void
  setIntensity: (intensity: number) => void
  setDurationMs: (durationMs: number) => void
  setContentRevealAt: (contentRevealAt: number) => void
  /** Applies a bundled intensity group (intensity + duration + reveal trigger). */
  applyIntensityGroup: (group: PopupOpenIntensityGroup) => void
  /** Records the clicked trigger's center so the next popup can launch from it. */
  captureOrigin: (point: ResolvedPoint) => void
  /**
   * Returns the captured origin when still fresh, without clearing it.
   * Pure read — safe to call from render (StrictMode double-invocation safe).
   */
  getFreshOrigin: () => ResolvedPoint | null
  /** Clears the captured origin. Idempotent. */
  clearOrigin: () => void
  reset: () => void
}

type PopupOpenAnimationStore = PopupOpenAnimationState & PopupOpenAnimationActions

const initialState: PopupOpenAnimationState = {
  style: DEFAULT_POPUP_OPEN_STYLE,
  intensity: DEFAULT_POPUP_OPEN_INTENSITY,
  durationMs: DEFAULT_POPUP_OPEN_DURATION_MS,
  contentRevealAt: DEFAULT_POPUP_CONTENT_REVEAL_AT,
  origin: null,
}

/**
 * Popup open/close animation store — holds the editor-configured style,
 * intensity, duration, and reveal trigger, plus the transient launch origin
 * captured when a home feature icon is clicked.
 */
export const usePopupOpenAnimationStore = create<PopupOpenAnimationStore>((set, get) => ({
  ...initialState,

  setStyle: (style) => {
    set({ style })
  },
  setIntensity: (intensity) => {
    set({ intensity: clamp01(intensity) })
  },
  setDurationMs: (durationMs) => {
    set({ durationMs: Math.max(100, durationMs) })
  },
  setContentRevealAt: (contentRevealAt) => {
    set({ contentRevealAt: Math.max(0, Math.min(100, contentRevealAt)) })
  },

  applyIntensityGroup: (group) => {
    set({
      intensity: clamp01(group.intensity),
      durationMs: Math.max(100, group.durationMs),
      contentRevealAt: Math.max(0, Math.min(100, group.contentRevealAt)),
    })
  },

  captureOrigin: (point) => {
    set({ origin: { x: point.x, y: point.y, capturedAt: Date.now() } })
  },

  getFreshOrigin: () => {
    const { origin } = get()
    if (!origin) return null
    if (Date.now() - origin.capturedAt > ORIGIN_FRESHNESS_MS) return null
    return { x: origin.x, y: origin.y }
  },

  clearOrigin: () => {
    set({ origin: null })
  },

  reset: () => {
    set({ ...initialState })
  },
}))

/**
 * Hook exposing the popup open/close animation configuration.
 *
 * @returns Style, intensity, duration, and reveal trigger values
 *
 * @example
 * ```tsx
 * const { style, intensity, durationMs, contentRevealAt } = usePopupOpenAnimationConfig()
 * ```
 */
export function usePopupOpenAnimationConfig() {
  return usePopupOpenAnimationStore(
    useShallow((state) => ({
      style: state.style,
      intensity: state.intensity,
      durationMs: state.durationMs,
      contentRevealAt: state.contentRevealAt,
    })),
  )
}

/**
 * Hook exposing popup open/close animation actions.
 *
 * @returns Setters, intensity-group apply, origin capture/consume, and reset
 *
 * @example
 * ```tsx
 * const { setStyle, setIntensity } = usePopupOpenAnimationActions()
 * setStyle('fly-in')
 * ```
 */
export function usePopupOpenAnimationActions() {
  return usePopupOpenAnimationStore(
    useShallow((state) => ({
      setStyle: state.setStyle,
      setIntensity: state.setIntensity,
      setDurationMs: state.setDurationMs,
      setContentRevealAt: state.setContentRevealAt,
      applyIntensityGroup: state.applyIntensityGroup,
      captureOrigin: state.captureOrigin,
      getFreshOrigin: state.getFreshOrigin,
      clearOrigin: state.clearOrigin,
      reset: state.reset,
    })),
  )
}
