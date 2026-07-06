/**
 * WinnersListRenderer Component
 *
 * Renders a scrollable list of winners with themed styling.
 * Uses winner entry template from theme for each row.
 *
 * COORDINATE SYSTEM (from Figma plugin LotteryPreviewPanel.tsx):
 * - winnersList.x/y: center of winnerslist container (ABSOLUTE to mode frame)
 * - winnersList.background.x/y: center of header background (ABSOLUTE to mode frame)
 * - winner.x/y: center of winner entry template (relative to winnersList TOP-LEFT)
 * - winner.background.x/y: center of entry background (relative to winner entry TOP-LEFT)
 * - winner.rank/name/prize.x/y: text position (relative to winner entry TOP-LEFT)
 *
 * All positions are CENTER-BASED and need conversion to top-left for CSS.
 */

import React, { useCallback, useMemo } from 'react'
import type { WinnersListComponent, Winner } from '@/app/components/dialogs/FigmaLotteryDialog/lib/types'
import { TextRenderer } from './TextRenderer'
import { ImageRenderer } from '@/app/components/dialogs/shared/renderers'
import { abbreviateNumber } from '@/app/utils/formatUtils'
import { sx } from '@/shared/utils/sx'

const WINNER_HIGHLIGHT_SHADOW_COLOR = 'oklch(from var(--color-gold) l c h / 0.6)'

export interface WinnersListRendererProps {
  /** Winners list component data from theme */
  winnersList: WinnersListComponent
  /** Header background image URL */
  headerBackgroundUrl: string
  /** Entry background image URL */
  entryBackgroundUrl: string
  /** Scale factor for rendering */
  scale: number
  /** List of winners to display */
  winners: Winner[]
  /** Base z-index (default: 30) */
  zIndex?: number
}

/**
 * Renders the Winners List Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const WinnersListRenderer: React.FC<WinnersListRendererProps> = ({
  winnersList,
  headerBackgroundUrl,
  entryBackgroundUrl,
  scale,
  winners,
  zIndex = 30,
}) => {
  const winner = winnersList.winner
  const entryBg = winner.background

  // Entry dimensions (scaled)
  const entryWidth = winner.w * scale
  const entryHeight = winner.h * scale

  // WinnersList container top-left (absolute, in scaled coords)
  const wlTopLeftX = (winnersList.x - winnersList.w / 2) * scale
  const wlTopLeftY = (winnersList.y - winnersList.h / 2) * scale

  // Winner entry top-left position (relative to winnersList top-left)
  // winner.x/y is center-based, relative to winnersList top-left origin
  const entryOffsetX = (winner.x - winner.w / 2) * scale
  const entryOffsetY = (winner.y - winner.h / 2) * scale

  // List container absolute position (where entries start)
  const listContainerStyle = useMemo(() => {
    return {
      position: 'absolute' as const,
      left: wlTopLeftX + entryOffsetX,
      top: wlTopLeftY + entryOffsetY,
      width: entryWidth,
      maxHeight: entryHeight * 3.5,
      overflowY: 'auto' as const,
      overflowX: 'hidden' as const,
      zIndex: zIndex + 1,
      scrollbarWidth: 'none' as const,
      msOverflowStyle: 'none' as const,
      pointerEvents: 'auto' as const, // Re-enable pointer events for scroll (parent has pointerEvents: none)
    }
  }, [wlTopLeftX, wlTopLeftY, entryOffsetX, entryOffsetY, entryWidth, entryHeight, zIndex])

  // Render a single winner entry
  const renderWinnerEntry = useCallback(
    (winnerData: Winner, index: number) => {
      const isHighlighted = winnerData.isCurrentUser

      // Entry background position: relative to entry top-left (0,0)
      // bg.x/y is center-based relative to entry top-left
      const bgLeft = (entryBg.x - entryBg.w / 2) * scale
      const bgTop = (entryBg.y - entryBg.h / 2) * scale

      return (
        <div
          key={`winner-${String(winnerData.position)}-${String(index)}`}
          style={sx({
            position: 'relative',
            width: entryWidth,
            height: entryHeight,
            marginBottom: 4 * scale,
            ...(isHighlighted && {
              boxShadow: `0 0 ${String(10 * scale)}px ${WINNER_HIGHLIGHT_SHADOW_COLOR}`,
              borderRadius: 8 * scale,
            }),
          })}
        >
          {/* Entry background */}
          <img
            src={entryBackgroundUrl}
            alt={`Winner ${String(winnerData.position)}`}
            style={sx({
              position: 'absolute',
              left: bgLeft,
              top: bgTop,
              width: entryBg.w * scale,
              height: entryBg.h * scale,
              maxWidth: 'none', // Prevent Tailwind reset from collapsing width in zero-dimension parents
              objectFit: 'fill',
              pointerEvents: 'none',
              zIndex: 1,
            })}
            draggable={false}
          />

          {/* Rank text - position relative to entry top-left */}
          <TextRenderer
            textData={winner.rank}
            scale={scale}
            text={String(winnerData.position)}
            positionMode='relative'
            baseOffset={{ x: 0, y: 0 }}
            zIndex={2}
          />

          {/* Name text - position relative to entry top-left */}
          <TextRenderer
            textData={winner.name}
            scale={scale}
            text={winnerData.isCurrentUser ? 'YOU' : winnerData.displayName}
            positionMode='relative'
            baseOffset={{ x: 0, y: 0 }}
            zIndex={2}
          />

          {/* Prize text - position relative to entry top-left */}
          {/* Show GC amount + SC amount */}
          <TextRenderer
            textData={winner.prize}
            scale={scale}
            text={`${abbreviateNumber(winnerData.amount)} GC + ${abbreviateNumber(winnerData.scAmount)} SC`}
            positionMode='relative'
            baseOffset={{ x: 0, y: 0 }}
            zIndex={2}
          />
        </div>
      )
    },
    [winner, entryBg, entryBackgroundUrl, entryWidth, entryHeight, scale],
  )

  return (
    <>
      {/* Header background - ABSOLUTE to mode frame */}
      <ImageRenderer
        src={headerBackgroundUrl}
        bounds={winnersList.background}
        scale={scale}
        alt='Winners list header'
        zIndex={zIndex}
      />

      {/* Winners list container */}
      <div style={listContainerStyle}>{winners.map((w, index) => renderWinnerEntry(w, index))}</div>
    </>
  )
}

export default WinnersListRenderer
