/**
 * NoWinView - Result view for no-win outcome
 *
 * Displays a fail state message with themed styling.
 */

import React from 'react'
import type { CSSProperties } from 'react'
import type {
  ExtractedAssets,
  RewardsBackgroundStyle,
  RewardsPrizeTextStyle,
  ButtonState,
} from '@/app/components/dialogs/FigmaWheelDialog/lib/types'
import { ButtonRenderer } from '../renderers/ButtonRenderer'
import { m as MotionEl } from 'motion/react'
import { sx } from '@/shared/utils/sx'
import { getFallbackResultButtonStyle } from './resultViewButtonStyle'

interface NoWinViewProps {
  wheelData: ExtractedAssets['wheelData']
  scale: number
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
 * Renders the No Win View mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const NoWinView: React.FC<NoWinViewProps> = ({
  wheelData,
  scale,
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
  const bgStyle = rewards?.backgrounds?.default
  const boxStyle = buildBoxStyle(bgStyle)
  const buttonStyles = rewards?.button?.stateStyles

  // Prize box styling matching production PrizeBox.module.scss
  const prizeBoxStyle: CSSProperties = {
    ...boxStyle,
    width: '100%',
    padding: `${String(Math.round(20 * scale))}px ${String(Math.round(24 * scale))}px`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    minHeight: `${String(Math.round(100 * scale))}px`,
    boxSizing: 'border-box',
    transition: 'all 0.2s ease',
    overflow: 'hidden',
  }

  // Prize content wrapper
  const prizeContentStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: `${String(Math.round(8 * scale))}px`,
    width: '100%',
  }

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
      {/* Header - Fail State */}
      {headerImage && headerBounds && (
        <div style={sx({ display: 'flex', justifyContent: 'center' })}>
          <img
            src={headerImage}
            alt='Better luck next time'
            style={sx({
              width: `${String(Math.round(headerBounds.w * scale))}px`,
              height: `${String(Math.round(headerBounds.h * scale))}px`,
              maxWidth: '100%',
            })}
          />
        </div>
      )}

      {/* No Win Message */}
      <div style={prizeBoxStyle}>
        <div style={prizeContentStyle}>
          <span
            style={sx({
              fontSize: `${String(Math.round(24 * scale))}px`,
              fontWeight: 'bold',
              letterSpacing: '0.5px',
              ...buildTextStyle(rewards?.prizes?.texts?.fail, 24),
            })}
          >
            Better luck next time!
          </span>
        </div>
      </div>

      {/* Close Button */}
      {showButton && (
        <div style={sx({ display: 'flex', justifyContent: 'center', marginTop: `${String(Math.round(8 * scale))}px` })}>
          {buttonStyles ? (
            <ButtonRenderer
              data-testid='no-win-view-button-click'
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
              data-testid='no-win-view-button-click-2'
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
