/**
 * WinFreeView - Result view for winning free prizes (GC, SC, spins, XP)
 *
 * Displays reward rows with themed styling matching production layout.
 * Uses PrizeBox-like structure with proper icon and text arrangement.
 */

import React from 'react'
import type { CSSProperties } from 'react'
import type {
  ExtractedAssets,
  RewardsBackgroundStyle,
  RewardsPrizeTextStyle,
  ButtonState,
  RewardRowData,
} from '@/app/components/dialogs/FigmaWheelDialog/lib/types'
import { ButtonRenderer } from '../renderers/ButtonRenderer'
import { formatCompact } from '@/app/utils/formatUtils'
import { m as MotionEl } from 'motion/react'
import { sx } from '@/shared/utils/sx'
import { getFallbackResultButtonStyle } from './resultViewButtonStyle'

interface WinFreeViewProps {
  wheelData: ExtractedAssets['wheelData']
  assets: ExtractedAssets
  scale: number
  rewardRows: RewardRowData[]
  buildTextStyle: (textStyle: RewardsPrizeTextStyle | undefined, fontSize: number) => CSSProperties
  buildBoxStyle: (bgStyle: RewardsBackgroundStyle | undefined) => CSSProperties
  headerImage?: string
  headerBounds?: { w: number; h: number; x: number; y: number }
  showButton: boolean
  buttonText: string
  buttonState: ButtonState
  onButtonMouseEnter: () => void
  onButtonMouseLeave: () => void
  onButtonClick?: () => void
}

/**
 * Format number for display (e.g., 1000 -> 1K, 1000000 -> 1M)
 * Accepts string or number input for flexibility
 */
function formatNumber(value: string | number): string {
  if (typeof value === 'string') {
    const normalized = value.trim()
    if (normalized === '') return normalized
    if (/[a-zA-Z]/.test(normalized)) return normalized

    const parsed = Number(normalized.replace(/,/g, ''))
    if (Number.isNaN(parsed)) return normalized
    return formatCompact(parsed)
  }

  if (Number.isNaN(value)) return String(value)
  return formatCompact(value)
}

/**
 * Render a single reward row based on type
 * Matches production PrizeBox/PrizeDisplay structure
 */
function renderRewardRow(
  row: RewardRowData,
  index: number,
  rewards: ExtractedAssets['wheelData']['rewards'],
  assets: ExtractedAssets,
  buildTextStyle: WinFreeViewProps['buildTextStyle'],
  buildBoxStyle: WinFreeViewProps['buildBoxStyle'],
  scale: number,
): React.ReactNode {
  const isHighlight = row.type === 'gcsc' || row.type === 'gc' || row.type === 'sc'
  const bgStyle = isHighlight ? rewards?.backgrounds?.highlight : rewards?.backgrounds?.default
  const boxStyle = buildBoxStyle(bgStyle)

  const iconSize = Math.round(48 * scale)
  const gap = Math.round(12 * scale)

  // Prize box styling matching production PrizeBox.module.scss
  const prizeBoxStyle: CSSProperties = {
    ...boxStyle,
    width: '100%',
    padding: `${String(Math.round(16 * scale))}px ${String(Math.round(20 * scale))}px`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    minHeight: `${String(Math.round(60 * scale))}px`,
    boxSizing: 'border-box',
    transition: 'all 0.2s ease',
    overflow: 'hidden',
  }

  // Prize content wrapper (horizontal flex for icon + text)
  const prizeContentStyle: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: `${String(gap)}px`,
    flexWrap: 'wrap',
    width: '100%',
  }

  // Prize row (icon + column)
  const prizeRowStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: `${String(gap)}px`,
  }

  // Prize column (label + value stacked)
  const prizeColumnStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 0,
  }

  // Prize text base style
  const prizeTextStyle: CSSProperties = {
    fontSize: `${String(Math.round(20 * scale))}px`,
    fontWeight: 'bold',
    letterSpacing: '0.5px',
  }

  switch (row.type) {
    case 'gcsc':
      return (
        <div key={`row-${String(index)}`} style={prizeBoxStyle}>
          <div style={prizeContentStyle}>
            {/* GC Prize */}
            <div style={prizeRowStyle}>
              {assets.rewardsPrizeImages?.gc && (
                <img
                  src={assets.rewardsPrizeImages.gc}
                  alt='GC'
                  style={sx({ width: iconSize, height: iconSize, objectFit: 'contain', flexShrink: 0 })}
                />
              )}
              <div style={prizeColumnStyle}>
                <span style={sx({ ...prizeTextStyle, ...buildTextStyle(rewards?.prizes?.texts?.gcTitle, 16) })}>
                  GOLD COINS
                </span>
                <span style={sx({ ...prizeTextStyle, ...buildTextStyle(rewards?.prizes?.texts?.gcValue, 24) })}>
                  {formatNumber(row.gcValue ?? 0)}
                </span>
              </div>
            </div>

            {/* Plus sign */}
            <span style={sx({ ...prizeTextStyle, ...buildTextStyle(rewards?.prizes?.texts?.plus, 20) })}>+</span>

            {/* SC Prize */}
            <div style={prizeRowStyle}>
              {assets.rewardsPrizeImages?.sc && (
                <img
                  src={assets.rewardsPrizeImages.sc}
                  alt='SC'
                  style={sx({ width: iconSize, height: iconSize, objectFit: 'contain', flexShrink: 0 })}
                />
              )}
              <div style={prizeColumnStyle}>
                <span style={sx({ ...prizeTextStyle, ...buildTextStyle(rewards?.prizes?.texts?.scTitle, 16) })}>
                  FREE SC
                </span>
                <span style={sx({ ...prizeTextStyle, ...buildTextStyle(rewards?.prizes?.texts?.scValue, 24) })}>
                  {formatNumber(row.scValue ?? 0)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )

    case 'gc':
      return (
        <div key={`row-${String(index)}`} style={prizeBoxStyle}>
          <div style={prizeContentStyle}>
            <div style={prizeRowStyle}>
              {assets.rewardsPrizeImages?.gc && (
                <img
                  src={assets.rewardsPrizeImages.gc}
                  alt='GC'
                  style={sx({ width: iconSize, height: iconSize, objectFit: 'contain', flexShrink: 0 })}
                />
              )}
              <div style={prizeColumnStyle}>
                <span style={sx({ ...prizeTextStyle, ...buildTextStyle(rewards?.prizes?.texts?.gcTitle, 16) })}>
                  GOLD COINS
                </span>
                <span style={sx({ ...prizeTextStyle, ...buildTextStyle(rewards?.prizes?.texts?.gcValue, 24) })}>
                  {formatNumber(row.gcValue ?? 0)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )

    case 'sc':
      return (
        <div key={`row-${String(index)}`} style={prizeBoxStyle}>
          <div style={prizeContentStyle}>
            <div style={prizeRowStyle}>
              {assets.rewardsPrizeImages?.sc && (
                <img
                  src={assets.rewardsPrizeImages.sc}
                  alt='SC'
                  style={sx({ width: iconSize, height: iconSize, objectFit: 'contain', flexShrink: 0 })}
                />
              )}
              <div style={prizeColumnStyle}>
                <span style={sx({ ...prizeTextStyle, ...buildTextStyle(rewards?.prizes?.texts?.scTitle, 16) })}>
                  FREE SC
                </span>
                <span style={sx({ ...prizeTextStyle, ...buildTextStyle(rewards?.prizes?.texts?.scValue, 24) })}>
                  {formatNumber(row.scValue ?? 0)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )

    case 'freeSpins':
      return (
        <div key={`row-${String(index)}`} style={prizeBoxStyle}>
          <div style={prizeContentStyle}>
            <span
              style={sx({
                ...prizeTextStyle,
                ...buildTextStyle(rewards?.prizes?.texts?.freeSpins, 20),
                maxWidth: '7ch',
                textAlign: 'center',
              })}
            >
              {row.value} FREE SPINS
            </span>
          </div>
        </div>
      )

    case 'xp':
      return (
        <div key={`row-${String(index)}`} style={prizeBoxStyle}>
          <div style={prizeContentStyle}>
            <span style={sx({ ...prizeTextStyle, ...buildTextStyle(rewards?.prizes?.texts?.xp, 20) })}>
              {formatNumber(row.value ?? 0)} {row.label ?? 'XP'}
            </span>
          </div>
        </div>
      )

    case 'pack':
    case 'frame':
    case 'avatar':
      return (
        <div key={`row-${String(index)}`} style={prizeBoxStyle}>
          <div style={prizeContentStyle}>
            <span style={sx({ ...prizeTextStyle, ...buildTextStyle(rewards?.prizes?.texts?.xp, 20) })}>
              {row.value ?? '1'} {row.label ?? cosmeticFallbackLabel(row.type)}
            </span>
          </div>
        </div>
      )

    default:
      return null
  }
}

/**
 * Renders the Win Free View mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const WinFreeView: React.FC<WinFreeViewProps> = ({
  wheelData,
  assets,
  scale,
  rewardRows,
  buildTextStyle,
  buildBoxStyle,
  headerImage,
  headerBounds,
  showButton,
  buttonText,
  buttonState,
  onButtonMouseEnter,
  onButtonMouseLeave,
  onButtonClick,
}) => {
  const rewards = wheelData.rewards
  const buttonStyles = rewards?.button?.stateStyles

  const fallbackButtonStyle = getFallbackResultButtonStyle(scale, buttonState)

  return (
    <div
      style={sx({
        display: 'flex',
        flexDirection: 'column',
        gap: `${String(Math.round(16 * scale))}px`,
        alignItems: 'center',
        width: '100%',
      })}
    >
      {/* Header - Success State */}
      {headerImage && headerBounds && (
        <div style={sx({ display: 'flex', justifyContent: 'center' })}>
          <img
            src={headerImage}
            alt='You won!'
            style={sx({
              width: `${String(Math.round(headerBounds.w * scale))}px`,
              height: `${String(Math.round(headerBounds.h * scale))}px`,
              maxWidth: '100%',
            })}
          />
        </div>
      )}

      {/* Reward Rows */}
      {rewardRows.map((row, index) =>
        renderRewardRow(row, index, rewards, assets, buildTextStyle, buildBoxStyle, scale),
      )}

      {/* Collect Button */}
      {showButton && (
        <div style={sx({ display: 'flex', justifyContent: 'center', marginTop: `${String(Math.round(8 * scale))}px` })}>
          {buttonStyles ? (
            <ButtonRenderer
              data-testid='win-free-view-button-click'
              buttonStyles={buttonStyles}
              currentState={buttonState}
              text={buttonText}
              onMouseEnter={onButtonMouseEnter}
              onMouseLeave={onButtonMouseLeave}
              onClick={onButtonClick}
              scale={scale}
            />
          ) : (
            <MotionEl.button
              data-testid='win-free-view-button-click-2'
              type='button'
              style={fallbackButtonStyle}
              onMouseEnter={onButtonMouseEnter}
              onMouseLeave={onButtonMouseLeave}
              onClick={onButtonClick}
            >
              {buttonText}
            </MotionEl.button>
          )}
        </div>
      )}
    </div>
  )
}

function cosmeticFallbackLabel(type: RewardRowData['type']): string {
  if (type === 'frame') return 'Avatar Frame'
  if (type === 'avatar') return 'Avatar'
  return 'Card Pack'
}
