/**
 * TicketPanelRenderer Component
 *
 * Renders a ticket panel with background, count text, next text, and progress bar.
 * Ported from figma-questline-exporter/src/ui/components/base/TicketPanelPreview.tsx
 */

import React, { useMemo } from 'react'
import type {
  TicketPanelComponent,
  TicketPanelCompactComponent,
} from '@/app/components/dialogs/FigmaLotteryDialog/lib/types'
import { convertFillToCSS } from '@/app/components/dialogs/FigmaQuestDialog/lib/utils/utils'
import { TextRenderer } from './TextRenderer'
import { ImageRenderer } from '@/app/components/dialogs/shared/renderers'
import { abbreviateNumber } from '@/app/utils/formatUtils'

export interface TicketPanelRendererProps {
  /** Ticket panel data from theme */
  ticketPanel: TicketPanelComponent
  /** Background image URL */
  backgroundUrl: string
  /** Scale factor for rendering */
  scale: number
  /** Ticket count to display */
  count: number
  /** Progress percentage (0-1) */
  progressPercent: number
  /** Next text (e.g., "Next: 50%") */
  nextText: string
  /** Base z-index (default: 20) */
  zIndex?: number
}

export interface TicketPanelCompactRendererProps {
  /** Compact ticket panel data from theme */
  ticketPanel: TicketPanelCompactComponent
  /** Background image URL */
  backgroundUrl: string
  /** Scale factor for rendering */
  scale: number
  /** Ticket count to display */
  count: number
  /** Base z-index (default: 20) */
  zIndex?: number
}

/**
 * Renders the Ticket Panel Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const TicketPanelRenderer: React.FC<TicketPanelRendererProps> = ({
  ticketPanel,
  backgroundUrl,
  scale,
  count,
  progressPercent,
  nextText,
  zIndex = 20,
}) => {
  const progressBar = ticketPanel.progressBar

  // Memoize progress bar styles
  const progressStyles = useMemo(() => {
    const width = progressBar.w * scale
    const height = progressBar.h * scale
    const left = (progressBar.x - progressBar.w / 2) * scale
    const top = (progressBar.y - progressBar.h / 2) * scale

    const trackFill = convertFillToCSS(progressBar.track.fill)
    const trackRadius = progressBar.track.cornerRadius
    const trackBorderRadius = `${String(trackRadius.topLeft * scale)}px ${String(trackRadius.topRight * scale)}px ${String(trackRadius.bottomRight * scale)}px ${String(trackRadius.bottomLeft * scale)}px`

    const thumbFill = convertFillToCSS(progressBar.thumb.fill)
    const thumbRadius = progressBar.thumb.cornerRadius
    const thumbBorderRadius = `${String(thumbRadius.topLeft * scale)}px ${String(thumbRadius.topRight * scale)}px ${String(thumbRadius.bottomRight * scale)}px ${String(thumbRadius.bottomLeft * scale)}px`

    const thumbWidth = width * Math.min(1, Math.max(0, progressPercent))

    return {
      container: {
        position: 'absolute' as const,
        left,
        top,
        width,
        height,
        background: trackFill,
        borderRadius: trackBorderRadius,
        zIndex: zIndex + 3,
        overflow: 'hidden' as const,
        pointerEvents: 'none' as const,
      },
      thumb: {
        position: 'absolute' as const,
        left: 0,
        top: 0,
        width: thumbWidth,
        height: '100%',
        background: thumbFill,
        borderRadius: thumbBorderRadius,
      },
    }
  }, [progressBar, scale, zIndex, progressPercent])

  return (
    <>
      {/* Background */}
      <ImageRenderer
        src={backgroundUrl}
        bounds={ticketPanel.background}
        scale={scale}
        alt='Ticket panel background'
        zIndex={zIndex}
      />

      {/* Count text */}
      <TextRenderer textData={ticketPanel.count} scale={scale} text={abbreviateNumber(count)} zIndex={zIndex + 1} />

      {/* Next text */}
      <TextRenderer textData={ticketPanel.next} scale={scale} text={nextText} zIndex={zIndex + 2} />

      {/* Progress bar */}
      <div style={progressStyles.container}>
        <div style={progressStyles.thumb} />
      </div>
    </>
  )
}

/**
 * Renders the Ticket Panel Compact Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const TicketPanelCompactRenderer: React.FC<TicketPanelCompactRendererProps> = ({
  ticketPanel,
  backgroundUrl,
  scale,
  count,
  zIndex = 20,
}) => {
  return (
    <>
      {/* Background */}
      <ImageRenderer
        src={backgroundUrl}
        bounds={ticketPanel.background}
        scale={scale}
        alt='Ticket panel background'
        zIndex={zIndex}
      />

      {/* Count text */}
      <TextRenderer textData={ticketPanel.count} scale={scale} text={abbreviateNumber(count)} zIndex={zIndex + 1} />
    </>
  )
}

export default TicketPanelRenderer
