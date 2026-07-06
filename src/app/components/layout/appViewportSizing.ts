export interface ViewportDimensions {
  /** Calculated container width */
  width: number
  /** Calculated container height */
  height: number
  /** Scale factor to apply to content */
  scale: number
}

/** Bezel offsets around a fake-phone frame before preview scaling. */
export interface ViewportFrameInsets {
  /** Leading inline bezel in CSS pixels */
  inlineStart: number
  /** Trailing inline bezel in CSS pixels */
  inlineEnd: number
  /** Top bezel in CSS pixels */
  blockStart: number
  /** Bottom bezel in CSS pixels */
  blockEnd: number
}

/**
 * Configuration for viewport sizing behavior
 */
export interface ViewportConfig {
  /** Fixed width mode: exact pixel width, no scaling */
  fixedWidth?: number
  /** Minimum viewport height before the frame is allowed to overflow */
  minHeight?: number
  /** Maximum viewport height for mobile simulation */
  maxHeight?: number
  /** Device mode: viewport dimensions for the selected phone */
  deviceViewport?: { width: number; height: number }
  /** Device mode: fake-phone bezel offsets around the viewport */
  frameInsets?: ViewportFrameInsets
}

/**
 * Minimum usable mock-phone frame height.
 *
 * A 600px-tall browser leaves 528px after the demo top bar; below this, the
 * harness scrolls instead of compressing app UI into an unusable sliver.
 */
export const MIN_MOBILE_VIEWPORT_HEIGHT = 528

const EMPTY_FRAME_INSETS: ViewportFrameInsets = {
  inlineStart: 0,
  inlineEnd: 0,
  blockStart: 0,
  blockEnd: 0,
}

function clampViewportHeight(
  availableHeight: number,
  maxHeight: number,
  minHeight = MIN_MOBILE_VIEWPORT_HEIGHT,
): number {
  const resolvedMinHeight = Math.min(minHeight, maxHeight)

  return Math.min(Math.max(availableHeight, resolvedMinHeight), maxHeight)
}

/**
 * Provides the calculate Viewport Dimensions runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function calculateViewportDimensions(
  config: ViewportConfig,
  availableWidth: number,
  availableHeight: number,
): ViewportDimensions | null {
  if (availableWidth === 0 || availableHeight === 0) return null

  // Fixed Width Mode: exact width, viewport-fit height with a phone-height ceiling, no scaling
  if (config.fixedWidth != null) {
    const maxHeight = config.maxHeight ?? availableHeight

    return {
      width: Math.min(config.fixedWidth, availableWidth),
      height: clampViewportHeight(availableHeight, maxHeight, config.minHeight),
      scale: 1,
    }
  }

  // Device Mode: use the selected phone as max-height, shrinking only until the usable floor
  if (config.deviceViewport) {
    const frameInsets = config.frameInsets ?? EMPTY_FRAME_INSETS
    const frameInlineSize = frameInsets.inlineStart + frameInsets.inlineEnd
    const frameBlockSize = frameInsets.blockStart + frameInsets.blockEnd
    const widthScale = Math.min(1, availableWidth / (config.deviceViewport.width + frameInlineSize))
    const containerWidth = config.deviceViewport.width * widthScale
    const scaledFrameBlockSize = frameBlockSize * widthScale
    const availableScreenHeight = Math.max(0, availableHeight - scaledFrameBlockSize)
    const maximumScreenHeight = config.deviceViewport.height * widthScale
    const containerHeight = clampViewportHeight(availableScreenHeight, maximumScreenHeight, config.minHeight)

    return { width: containerWidth, height: containerHeight, scale: widthScale }
  }

  return null
}
