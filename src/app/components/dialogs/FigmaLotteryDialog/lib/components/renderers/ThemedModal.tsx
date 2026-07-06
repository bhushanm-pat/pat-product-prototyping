/**
 * ThemedModal Component
 *
 * A reusable themed modal dialog using 9-slice scaling for the frame.
 * Supports themed text styles for title, text, and link elements.
 *
 * Features:
 * - 9-slice scalable frame (corners fixed, edges stretch)
 * - Themed text styles from JSON
 * - Close button positioned relative to top-right corner
 * - Content area with flexible height based on children
 * - Scale factor based on MIN/MAX width constraints
 */

import React, { useMemo, useCallback } from 'react'
import type {
  ModalMeta,
  ModalTextStyle,
  ExtractedModalAssets,
} from '@/app/components/dialogs/FigmaLotteryDialog/lib/types'
import { convertFillToCSS } from '@/app/components/dialogs/FigmaQuestDialog/lib/utils/utils'
import { m as MotionEl } from 'motion/react'
import { sx } from '@/shared/utils/sx'
import { clampModalWidth } from './themedModalLayout'

const MODAL_OVERLAY_BACKGROUND = 'var(--color-surface-overlay)'

export interface ThemedModalProps {
  /** Modal metadata from theme JSON (meta.modal) */
  modalMeta: ModalMeta
  /** Extracted modal assets (9-slice images and close button) */
  assets: ExtractedModalAssets
  /** Callback when close button is clicked */
  onClose: () => void
  /** Content to render inside the modal */
  children: React.ReactNode
  /** Additional padding inside the content area */
  contentPadding?: number
  /** Z-index for the modal overlay */
  zIndex?: number
}

interface ThemedTextProps {
  style: ModalTextStyle
  scale: number
  children: React.ReactNode
  className?: string
}

/**
 * ThemedText - Renders text with themed styling from ModalTextStyle
 */
const ThemedText: React.FC<ThemedTextProps> = ({ style, scale, children, className }) => {
  const { fillCSS, isGradient, fontSize, fontWeight, textShadow, strokeWidth, strokeColor } = useMemo(() => {
    const css = convertFillToCSS(style.fill)
    const isGrad = style.fill.type === 'gradient'

    const shadow = style.dropShadow
      ? `${String(style.dropShadow.x * scale)}px ${String(style.dropShadow.y * scale)}px ${String(style.dropShadow.blur * scale)}px ${style.dropShadow.color}`
      : 'none'

    const sWidth = style.stroke ? style.stroke.width * scale : 0
    const sColor = style.stroke?.color ?? 'transparent'

    return {
      fillCSS: css,
      isGradient: isGrad,
      fontSize: style.fontSize * scale,
      fontWeight: style.fontWeight,
      textShadow: shadow,
      strokeWidth: sWidth,
      strokeColor: sColor,
    }
  }, [style, scale])

  const hasShadow = textShadow !== 'none'
  const hasStroke = strokeWidth > 0

  const baseTextStyle: React.CSSProperties = {
    display: 'block',
    fontSize,
    fontWeight,
    lineHeight: 1.4,
  }

  if (isGradient) {
    return (
      <div className={className} style={sx({ position: 'relative' })}>
        {hasShadow && (
          <span
            style={sx({
              ...baseTextStyle,
              position: 'absolute',
              left: 0,
              top: 0,
              textShadow,
              color: 'transparent',
            })}
            aria-hidden='true'
          >
            {children}
          </span>
        )}
        <span
          style={sx({
            ...baseTextStyle,
            position: 'relative',
            background: fillCSS,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            color: 'transparent',
            ...(hasStroke && {
              WebkitTextStroke: `${String(strokeWidth)}px ${strokeColor}`,
              paintOrder: 'stroke fill',
            }),
          })}
        >
          {children}
        </span>
      </div>
    )
  }

  return (
    <div className={className}>
      <span
        style={sx({
          ...baseTextStyle,
          textShadow: hasShadow ? textShadow : undefined,
          color: fillCSS,
          ...(hasStroke && {
            WebkitTextStroke: `${String(strokeWidth)}px ${strokeColor}`,
            paintOrder: 'stroke fill',
          }),
        })}
      >
        {children}
      </span>
    </div>
  )
}

/**
 * ThemedModal - Main component for rendering themed modal with 9-slice frame
 */
export const ThemedModal: React.FC<ThemedModalProps> = ({
  modalMeta,
  assets,
  onClose,
  children,
  contentPadding = 16,
  zIndex = 200,
}) => {
  // Calculate scale factor based on modal width constraints
  const { scale, modalWidth, corners, topRowHeight, bottomRowHeight } = useMemo(() => {
    const originalWidth = modalMeta.w
    const clampedWidth = clampModalWidth(originalWidth)
    const scl = clampedWidth / originalWidth

    // Scale corners (fixed sizes after scaling)
    const cornerTL = { w: modalMeta.tl.w * scl, h: modalMeta.tl.h * scl }
    const cornerTR = { w: modalMeta.tr.w * scl, h: modalMeta.tr.h * scl }
    const cornerBL = { w: modalMeta.bl.w * scl, h: modalMeta.bl.h * scl }
    const cornerBR = { w: modalMeta.br.w * scl, h: modalMeta.br.h * scl }

    // Row heights (use max in case corners differ)
    const topHeight = Math.max(cornerTL.h, cornerTR.h)
    const bottomHeight = Math.max(cornerBL.h, cornerBR.h)

    return {
      scale: scl,
      modalWidth: clampedWidth,
      corners: { tl: cornerTL, tr: cornerTR, bl: cornerBL, br: cornerBR },
      topRowHeight: topHeight,
      bottomRowHeight: bottomHeight,
    }
  }, [modalMeta])

  // Calculate close button position (offset from right edge)
  const closeButtonStyle = useMemo((): React.CSSProperties | null => {
    if (!modalMeta.close) return null

    const originalWidth = modalMeta.w
    const closeX = modalMeta.close.x
    const closeW = modalMeta.close.w
    const closeY = modalMeta.close.y

    // Calculate offset from RIGHT edge of original modal
    const offsetFromRight = originalWidth - (closeX + closeW)

    return {
      position: 'absolute',
      right: offsetFromRight * scale,
      top: closeY * scale,
      width: modalMeta.close.w * scale,
      height: modalMeta.close.h * scale,
      cursor: 'pointer',
      zIndex: 10,
      background: 'none',
      border: 'none',
      padding: 0,
    }
  }, [modalMeta, scale])

  // Grid template for 9-slice layout
  const gridStyle = useMemo(
    (): React.CSSProperties => ({
      display: 'grid',
      gridTemplateColumns: `${String(corners.tl.w)}px 1fr ${String(corners.tr.w)}px`,
      gridTemplateRows: `${String(topRowHeight)}px 1fr ${String(bottomRowHeight)}px`,
      width: modalWidth,
      position: 'relative',
    }),
    [corners, topRowHeight, bottomRowHeight, modalWidth],
  )

  // Render a single 9-slice piece
  const renderSlice = useCallback(
    (src: string, key: string, isCorner: boolean, fixedWidth?: number, fixedHeight?: number): React.ReactNode => {
      const style: React.CSSProperties = isCorner
        ? {
            width: fixedWidth,
            height: fixedHeight,
            display: 'block',
          }
        : {
            width: '100%',
            height: '100%',
            objectFit: 'fill' as const,
            display: 'block',
            minWidth: 0,
            minHeight: 0,
          }

      return <img key={key} src={src} alt='' style={style} draggable={false} />
    },
    [],
  )

  return (
    <div
      data-testid='lottery-modal-overlay'
      style={sx({
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: MODAL_OVERLAY_BACKGROUND,
        zIndex,
      })}
      onClick={onClose}
      role='dialog'
      aria-modal='true'
    >
      <div
        data-testid='themed-modal-stop-propagation'
        style={gridStyle}
        onClick={(e) => {
          e.stopPropagation()
        }}
      >
        {/* Row 1: TL, T, TR */}
        {renderSlice(assets.slices.tl, 'tl', true, corners.tl.w, corners.tl.h)}
        {renderSlice(assets.slices.t, 't', false)}
        {renderSlice(assets.slices.tr, 'tr', true, corners.tr.w, corners.tr.h)}

        {/* Row 2: L, C, R */}
        {renderSlice(assets.slices.l, 'l', false)}
        <div style={sx({ position: 'relative', overflow: 'hidden' })}>
          <img
            src={assets.slices.c}
            alt=''
            style={sx({
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'fill',
            })}
            draggable={false}
          />
          {/* Content area */}
          <div
            style={sx({
              position: 'relative',
              padding: contentPadding * scale,
              zIndex: 1,
            })}
          >
            {children}
          </div>
        </div>
        {renderSlice(assets.slices.r, 'r', false)}

        {/* Row 3: BL, B, BR */}
        {renderSlice(assets.slices.bl, 'bl', true, corners.bl.w, corners.bl.h)}
        {renderSlice(assets.slices.b, 'b', false)}
        {renderSlice(assets.slices.br, 'br', true, corners.br.w, corners.br.h)}

        {/* Close button - positioned relative to grid container */}
        {closeButtonStyle && assets.closeIcon && (
          <MotionEl.button
            data-testid='themed-modal-close'
            type='button'
            style={closeButtonStyle}
            onClick={onClose}
            aria-label='Close'
          >
            <img
              src={assets.closeIcon}
              alt='Close'
              style={sx({ width: '100%', height: '100%', objectFit: 'contain' })}
              draggable={false}
            />
          </MotionEl.button>
        )}
      </div>
    </div>
  )
}

export { ThemedText }
export default ThemedModal
