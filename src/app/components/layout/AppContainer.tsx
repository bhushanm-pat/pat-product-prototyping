/**
 * AppContainer - Isolated container for the mock app
 *
 * This component creates an iframe-like isolation boundary:
 * - CSS containment prevents modals from escaping
 * - Scroll isolation keeps scrolling within the container
 * - Stacking context isolation prevents z-index conflicts with demo UI
 *
 * Two viewport modes are supported:
 *
 * 1. Device Mode (phone sizes):
 *    - Maintains device aspect ratio (contain behavior)
 *    - Content is scaled to fit using CSS transform
 *    - Scale factor = containerWidth / deviceViewportWidth
 *
 * 2. Fixed Width Mode:
 *    - Uses exact pixel width specified
 *    - Height fills available space
 *    - Scale factor is always 1 (no content scaling)
 *
 * @remarks
 * - Uses JS-calculated dimensions for reliable sizing
 * - Mode selection is supplied through the explicit viewport prop
 */

import { PortalProvider } from '@/app/providers'
import { FireworkOverlay } from '@/app/components/rewards/celebrations/FireworkOverlay'
import { useRef, useState, useLayoutEffect, type CSSProperties, type ReactNode } from 'react'
import { useBrand } from '@/app/brands'
import { useSidebarOpen } from '@/app/stores/core/useUIStore'
import type { PhoneDeviceFrame } from '@/app/data/phoneDevices'
import { sx } from '@/shared/utils/sx'
import {
  calculateViewportDimensions,
  MIN_MOBILE_VIEWPORT_HEIGHT,
  type ViewportConfig,
  type ViewportDimensions,
} from './appViewportSizing'

interface AppContainerViewportSize {
  /** Width in CSS pixels */
  width: number
  /** Height in CSS pixels */
  height: number
}

/**
 * Explicit viewport contract supplied by the demo shell to the app runtime.
 */
export type AppContainerViewport =
  | {
      /** Full-width preview without the mobile frame */
      mode: 'desktopPreview'
    }
  | {
      /** Phone device simulation with scaled content */
      mode: 'device'
      /** Resolved phone device ID used for data attributes */
      deviceId: string
      /** Resolved phone viewport dimensions used for sizing */
      deviceViewport: AppContainerViewportSize
      /** Resolved fake-phone frame image and bezel geometry */
      deviceFrame: PhoneDeviceFrame
    }
  | {
      /** Exact-width mobile frame with no content scaling */
      mode: 'fixedWidth'
      /** Selected frame width in CSS pixels */
      fixedWidth: number
      /** Resolved phone viewport dimensions used for height floor */
      deviceViewport: AppContainerViewportSize
    }

interface AppContainerProps {
  children: ReactNode
  viewport: AppContainerViewport
}

type AppViewportStyle = CSSProperties & {
  '--app-viewport-height'?: string
  '--app-viewport-width'?: string
}

type AppDeviceFrameStyle = CSSProperties & {
  '--app-device-screen-radius'?: string
}

// Height offset for demo UI top bar (48px height + 8px top margin + 8px bottom margin + 8px breathing room)
const TOP_BAR_OFFSET = 72

/**
 * Hook to calculate viewport dimensions and scale factor.
 *
 * Supports two modes:
 * 1. Fixed Width: Uses exact pixel width, height fills available space, scale = 1
 * 2. Device Mode: Maintains aspect ratio with content scaling
 *
 * @param config - Viewport configuration (fixedWidth OR deviceViewport)
 * @returns Object with parentRef, calculated dimensions, and scale factor
 */
function useViewportDimensions(config: ViewportConfig | null) {
  const hasConfig = config !== null
  const { fixedWidth, minHeight, maxHeight, deviceViewport, frameInsets } = config ?? {}
  const initialMaxHeight = maxHeight ?? deviceViewport?.height ?? 812
  const parentRef = useRef<HTMLDivElement>(null)
  const [dimensions, setDimensions] = useState<ViewportDimensions>({
    width: fixedWidth ?? deviceViewport?.width ?? 375,
    height: initialMaxHeight,
    scale: 1,
  })

  useLayoutEffect(() => {
    if (!hasConfig) return

    const parent = parentRef.current
    if (!parent) return

    const updateDimensions = () => {
      const parentRect = parent.getBoundingClientRect()
      const availableWidth = parentRect.width
      const availableHeight = parentRect.height

      const nextDimensions = calculateViewportDimensions(
        { fixedWidth, minHeight, maxHeight, deviceViewport, frameInsets },
        availableWidth,
        availableHeight,
      )
      if (nextDimensions) setDimensions(nextDimensions)
    }

    const resizeObserver = new ResizeObserver(updateDimensions)
    resizeObserver.observe(parent)

    // Initial calculation
    updateDimensions()

    return () => {
      resizeObserver.disconnect()
    }
  }, [fixedWidth, frameInsets, hasConfig, minHeight, maxHeight, deviceViewport])

  return { parentRef, ...dimensions }
}

/**
 * AppContainer Component
 *
 * @param props - Component props
 * @param props.children - PlayFame app content to render inside the container
 * @param props.viewport - Resolved viewport mode and sizing data
 * @returns Isolated container with dynamic viewport sizing and content scaling
 */
export function AppContainer({ children, viewport }: AppContainerProps) {
  const brand = useBrand()
  const isSidebarOpen = useSidebarOpen()
  const isDesktopPreview = viewport.mode === 'desktopPreview'
  const deviceFrame = viewport.mode === 'device' ? viewport.deviceFrame : null

  // Build viewport config based on mode (unused in desktop preview)
  const viewportConfig: ViewportConfig | null =
    viewport.mode === 'fixedWidth'
      ? {
          fixedWidth: viewport.fixedWidth,
          minHeight: MIN_MOBILE_VIEWPORT_HEIGHT,
          maxHeight: viewport.deviceViewport.height,
        }
      : viewport.mode === 'device'
        ? {
            deviceViewport: viewport.deviceViewport,
            frameInsets: viewport.deviceFrame.insets,
            minHeight: MIN_MOBILE_VIEWPORT_HEIGHT,
          }
        : null

  // Calculate viewport dimensions and scale factor (mobile modes only)
  const { parentRef, width, height, scale } = useViewportDimensions(viewportConfig)

  // Determine content dimensions and scale based on mode
  const isFixedWidthMode = viewport.mode === 'fixedWidth'
  const contentWidth = isDesktopPreview ? '100%' : isFixedWidthMode ? width : viewport.deviceViewport.width
  const contentHeight = isDesktopPreview ? '100%' : isFixedWidthMode ? height : height / scale
  const viewportMinWidth = isDesktopPreview ? undefined : width
  const viewportMaxHeight = isDesktopPreview
    ? undefined
    : isFixedWidthMode
      ? viewport.deviceViewport.height
      : viewport.deviceViewport.height * scale
  const viewportMinHeight =
    isDesktopPreview || viewportMaxHeight === undefined
      ? undefined
      : Math.min(MIN_MOBILE_VIEWPORT_HEIGHT, viewportMaxHeight)
  const scaledFrameInsets =
    deviceFrame === null
      ? null
      : {
          inlineStart: deviceFrame.insets.inlineStart * scale,
          inlineEnd: deviceFrame.insets.inlineEnd * scale,
          blockStart: deviceFrame.insets.blockStart * scale,
          blockEnd: deviceFrame.insets.blockEnd * scale,
        }
  const frameOuterWidth =
    scaledFrameInsets === null ? width : width + scaledFrameInsets.inlineStart + scaledFrameInsets.inlineEnd
  const frameOuterHeight =
    scaledFrameInsets === null ? height : height + scaledFrameInsets.blockStart + scaledFrameInsets.blockEnd
  const screenRadius = deviceFrame === null ? undefined : `${String(Math.max(2, deviceFrame.screenRadius * scale))}px`

  function renderViewport() {
    return (
      <div
        className={`app-viewport relative overflow-hidden bg-surface-base ${
          isDesktopPreview ? 'w-full h-full' : deviceFrame ? 'app-device-frame__viewport' : 'shadow-2xl rounded-lg'
        }`}
        style={
          isDesktopPreview
            ? sx<AppViewportStyle>({
                contain: 'layout style paint',
                containerType: 'inline-size',
                containerName: 'app-viewport',
                isolation: 'isolate',
                overflow: 'clip',
                '--app-viewport-height': '100%',
                '--app-viewport-width': '100%',
              })
            : sx<AppViewportStyle>({
                width,
                height: '100%',
                maxHeight: viewportMaxHeight,
                minWidth: viewportMinWidth,
                minHeight: viewportMinHeight,
                contain: 'layout style paint',
                isolation: 'isolate',
                overflow: 'clip',
                '--app-viewport-height': `${String(height)}px`,
                '--app-viewport-width': `${String(width)}px`,
              })
        }
        data-viewport-mode={viewport.mode}
        data-device-id={viewport.mode === 'device' ? viewport.deviceId : undefined}
        data-fixed-width={viewport.mode === 'fixedWidth' ? viewport.fixedWidth : undefined}
        data-scale={isDesktopPreview ? '1' : scale.toFixed(4)}
      >
        <div
          className={`app-scaler absolute top-0 left-0 overflow-hidden ${isDesktopPreview ? 'w-full h-full' : ''}`}
          style={
            isDesktopPreview
              ? undefined
              : sx({
                  width: contentWidth,
                  height: contentHeight,
                  minWidth: contentWidth,
                  minHeight: contentHeight,
                  transform: scale !== 1 ? `scale(${String(scale)})` : undefined,
                  transformOrigin: 'top left',
                })
          }
        >
          <PortalProvider>
            {children}
            <FireworkOverlay />
          </PortalProvider>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={parentRef}
      className='app-container relative w-full flex justify-center items-start'
      style={sx({
        marginTop: TOP_BAR_OFFSET,
        height: `calc(100% - ${String(TOP_BAR_OFFSET)}px)`,
        overflowX: 'hidden',
        overflowY: isDesktopPreview || isSidebarOpen ? 'hidden' : 'auto',
      })}
      data-app-root
      data-app
      data-brand={brand.themeClass}
      data-sidebar-open={isSidebarOpen ? 'true' : 'false'}
    >
      {deviceFrame && scaledFrameInsets ? (
        <div
          className='app-device-frame'
          style={sx<AppDeviceFrameStyle>({
            width: frameOuterWidth,
            height: frameOuterHeight,
            paddingBlockStart: scaledFrameInsets.blockStart,
            paddingBlockEnd: scaledFrameInsets.blockEnd,
            paddingInlineStart: scaledFrameInsets.inlineStart,
            paddingInlineEnd: scaledFrameInsets.inlineEnd,
            '--app-device-screen-radius': screenRadius,
          })}
          data-phone-frame={deviceFrame.id}
          data-testid='app-device-frame'
        >
          <img
            className='app-device-frame__image'
            src={deviceFrame.imageSrc}
            alt=''
            aria-hidden='true'
            draggable={false}
          />
          <div className='app-device-frame__screen'>{renderViewport()}</div>
        </div>
      ) : (
        renderViewport()
      )}
    </div>
  )
}
