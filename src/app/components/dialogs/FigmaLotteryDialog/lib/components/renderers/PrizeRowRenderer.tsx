/**
 * PrizeRowRenderer Component
 *
 * Renders 1-4 prize items in a row layout with themed styling.
 * Positions are determined by the prizerow layout data based on item count.
 *
 * Features:
 * - Dynamic layout based on prize count (1-4 items)
 * - Center-based coordinate conversion
 * - Themed background, icon bounds, and text styling
 * - Placeholder icons for prize types (GC, SC, FREE_SPINS, RANDOM_REWARD, XP)
 */

import React, { useMemo } from 'react'
import type {
  LotteryPrize,
  LotteryPrizeType,
  PrizeitemMeta,
  PrizerowLayout,
  TextElement,
} from '@/app/components/dialogs/FigmaLotteryDialog/lib/types'
import { formatCompact } from '@/app/utils/formatUtils'
import { TextRenderer } from './TextRenderer'
import { sx } from '@/shared/utils/sx'
// asBoolean removed — using explicit null checks instead

/** Default icon paths for each prize type */
const DEFAULT_PRIZE_ICONS: Record<LotteryPrizeType, string> = {
  GC: '/assets/images/rewards/gold-coins.webp',
  SC: '/assets/images/rewards/sweeps-coins.webp',
  FREE_SPINS: '/assets/images/rewards/free-spins.webp',
  RANDOM_REWARD: '/assets/images/rewards/random.webp',
  XP: '/assets/images/rewards/badge.webp',
}

/** Display names for prize types */
const PRIZE_TYPE_LABELS: Record<LotteryPrizeType, string> = {
  GC: 'GC',
  SC: 'SC',
  FREE_SPINS: 'Free Spins',
  RANDOM_REWARD: 'Mystery Wheel',
  XP: 'StarPoints',
}

export interface PrizeRowRendererProps {
  /** Prizerow layout data (positions for 1-4 items) */
  prizerow: PrizerowLayout
  /** Shared prizeitem styling from meta */
  prizeitemMeta: PrizeitemMeta
  /** Prizes to display (max 4, ordered: GC -> SC -> FREE_SPINS -> RANDOM_REWARD -> XP) */
  prizes: LotteryPrize[]
  /** Scale factor for rendering */
  scale: number
  /** Z-index for layering */
  zIndex?: number
  /** Prizeitem background blob URL */
  prizeitemBackgroundUrl?: string
  /** Themed prize icon blob URLs (keyed by 'sc', 'gc', 'freespins') */
  prizeIcons?: Partial<Record<'sc' | 'gc' | 'freespins', string>>
}

/**
 * PrizeRowRenderer - Renders a row of 1-4 prize items
 */
/**
 * Get themed icon URL for a prize type, falling back to default.
 */
function getIconUrl(
  prizeType: LotteryPrizeType,
  prizeIcons?: Partial<Record<'sc' | 'gc' | 'freespins', string>>,
  prizeIconOverride?: string,
): string {
  // Use explicit override first
  if (prizeIconOverride) return prizeIconOverride

  // Check for themed icon
  if (prizeIcons) {
    switch (prizeType) {
      case 'GC':
        if (prizeIcons.gc) return prizeIcons.gc
        break
      case 'SC':
        if (prizeIcons.sc) return prizeIcons.sc
        break
      case 'FREE_SPINS':
        if (prizeIcons.freespins) return prizeIcons.freespins
        break
    }
  }

  // Fall back to default
  return DEFAULT_PRIZE_ICONS[prizeType]
}

/**
 * Renders the Prize Row Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const PrizeRowRenderer: React.FC<PrizeRowRendererProps> = ({
  prizerow,
  prizeitemMeta,
  prizes,
  scale,
  zIndex = 18,
  prizeitemBackgroundUrl,
  prizeIcons,
}) => {
  // Limit to max 4 prizes
  const displayPrizes = useMemo(() => prizes.slice(0, 4), [prizes])

  // Get positions based on prize count
  const positions = useMemo(() => {
    const count = Math.max(1, Math.min(displayPrizes.length, 4)) as 1 | 2 | 3 | 4
    return prizerow[String(count) as '1' | '2' | '3' | '4']
  }, [prizerow, displayPrizes.length])

  const { background, text, icon } = prizeitemMeta

  // Original prizeitem size (from meta.prizeitem.background)
  const originalWidth = background.w
  const originalHeight = background.h

  return (
    <>
      {positions.map((pos, index) => {
        if (index >= displayPrizes.length) return null
        const prize = displayPrizes[index]
        if (!prize) return null

        // Calculate internal scale: ratio of this entry's size to original prizeitem size
        const internalScaleX = pos.w / originalWidth
        const internalScaleY = pos.h / originalHeight
        // Use uniform scale for icons to maintain consistent appearance across all prize items
        const uniformInternalScale = Math.min(internalScaleX, internalScaleY)

        // Combined scale for each axis (internal scale * render scale)
        const combinedScaleX = internalScaleX * scale
        const combinedScaleY = internalScaleY * scale
        // Uniform combined scale for icons
        const uniformCombinedScale = uniformInternalScale * scale

        // Prizeitem container position (center-based to top-left)
        const itemLeft = (pos.x - pos.w / 2) * scale
        const itemTop = (pos.y - pos.h / 2) * scale
        const itemWidth = pos.w * scale
        const itemHeight = pos.h * scale

        // Background position (scaled from original, center-based)
        const bgLeft = (background.x * internalScaleX - (background.w * internalScaleX) / 2) * scale
        const bgTop = (background.y * internalScaleY - (background.h * internalScaleY) / 2) * scale
        const bgWidth = background.w * combinedScaleX
        const bgHeight = background.h * combinedScaleY

        // Icon dimensions using uniform scale to maintain consistent icon heights across all prize items
        // This ensures all icons appear at the same visual size regardless of how the prize item is stretched
        const iconWidth = icon.w * uniformCombinedScale
        const iconHeight = icon.h * uniformCombinedScale
        // Icon position: scale the center position by internal scale, then convert to top-left
        // Use uniform scale for Y to maintain consistent vertical position across prize items
        // Use itemWidth-based centering for horizontal position to keep icon centered in the item
        const iconCenterX = itemWidth / 2 // Center horizontally within the prize item
        const iconCenterY = icon.y * uniformInternalScale * scale // Uniform vertical scaling
        const iconLeft = iconCenterX - iconWidth / 2
        const iconTop = iconCenterY - iconHeight / 2

        // Get icon URL and label (themed icons take precedence)
        const iconUrl = getIconUrl(prize.type, prizeIcons, prize.iconUrl)
        const displayName = prize.displayName ?? PRIZE_TYPE_LABELS[prize.type]
        const amountText = formatCompact(prize.amount)

        // Create TextElement with scaled positions/sizes for TextRenderer
        // Text displays: "50K GC", "Free SC 200", "10 Free Spins"
        const prizeTextContent = prize.type === 'SC' ? `Free SC ${amountText}` : `${amountText} ${displayName}`
        // Use uniform scale for text dimensions to ensure text always fits within its container
        // Font size, width, and height must all scale uniformly to maintain the original proportions
        const textElement: TextElement = {
          ...text,
          // Position is scaled per-axis to stay within the prize item bounds
          x: text.x * internalScaleX,
          y: text.y * internalScaleY,
          // Dimensions use uniform scale to match font size scaling
          w: text.w * uniformInternalScale,
          h: text.h * uniformInternalScale,
          fontSize: text.fontSize * uniformInternalScale,
          align: 'center', // Prize text is always centered
        }

        return (
          <div
            key={`prize-${String(index)}-${prize.type}`}
            style={sx({
              position: 'absolute',
              left: itemLeft,
              top: itemTop,
              width: itemWidth,
              height: itemHeight,
              zIndex,
              pointerEvents: 'none',
            })}
          >
            {/* Background image */}
            {prizeitemBackgroundUrl && (
              <img
                src={prizeitemBackgroundUrl}
                alt=''
                style={sx({
                  position: 'absolute',
                  left: bgLeft,
                  top: bgTop,
                  width: bgWidth,
                  height: bgHeight,
                  maxWidth: 'none', // Prevent Tailwind reset from constraining width
                  objectFit: 'contain',
                  pointerEvents: 'none',
                })}
              />
            )}

            {/* Prize icon */}
            <img
              src={iconUrl}
              alt={displayName}
              style={sx({
                position: 'absolute',
                left: iconLeft,
                top: iconTop,
                width: iconWidth,
                height: iconHeight,
                maxWidth: 'none', // Prevent Tailwind reset from constraining width
                objectFit: 'contain',
                pointerEvents: 'none',
              })}
            />

            {/* Prize text using TextRenderer for proper gradient/shadow support */}
            {/* useFixedHeight ensures consistent vertical text position regardless of line count */}
            <TextRenderer
              textData={textElement}
              scale={scale}
              text={prizeTextContent}
              zIndex={1}
              multiLine={true}
              useFixedHeight={true}
            />
          </div>
        )
      })}
    </>
  )
}

export default PrizeRowRenderer
