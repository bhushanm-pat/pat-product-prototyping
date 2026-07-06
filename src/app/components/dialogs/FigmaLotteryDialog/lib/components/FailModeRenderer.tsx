/**
 * FailModeRenderer - Lottery Fail Mode Display
 *
 * Renders the "user lost / didn't participate" state.
 * Shows "No Win" text, countdown to next draw,
 * winners list from the completed draw, and action button.
 */

import { ButtonRenderer } from '@/app/components/dialogs/FigmaQuestDialog/lib/components/renderers/ButtonRenderer'
import { m } from 'motion/react'
import React from 'react'
import { ModeBackgroundImage, ModeHeader, type ModeRendererProps } from './lotteryModeTypes'
import { CountdownRenderer } from './renderers/CountdownRenderer'
import { TextRenderer } from './renderers/TextRenderer'
import { WinnersListRenderer } from './renderers/WinnersListRenderer'

import { sx } from '@/shared/utils/sx'

/** Shared style for animated layer wrappers */
const layerStyle = (zIndex: number) =>
  sx({ position: 'absolute', zIndex, width: '100%', height: '100%', pointerEvents: 'none' })

/**
 * FailModeRenderer Component
 *
 * @param props - Shared mode renderer props (destructures only fail-mode fields)
 */
export const FailModeRenderer: React.FC<ModeRendererProps> = ({
  lotteryData,
  assets,
  scale,
  hasPlayed,
  animationConfig,
  prizeText,
  prize2Text,
  countdownSeconds,
  winners,
  buttonText,
  effectiveButtonState,
  onButtonMouseEnter,
  onButtonMouseLeave,
  onButtonClick,
}) => {
  const failData = lotteryData.modes.fail
  const initial = hasPlayed ? 'visible' : 'hidden'

  return (
    <>
      {/* Background - NOT animated */}
      <ModeBackgroundImage
        background={failData.background}
        backgroundUrl={assets.modeBackgrounds.fail}
        alt='Lottery fail background'
        scale={scale}
      />

      {/* Header (optional) - Layer 1 */}
      <m.div
        key='fail-header'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer1Variants}
        style={layerStyle(50)}
      >
        <ModeHeader header={failData.header} headerUrl={assets.headers?.fail} scale={scale} />
      </m.div>

      {/* Title Text (optional) - Layer 2 */}
      {failData.title && (
        <m.div
          key='fail-title'
          initial={initial}
          animate='visible'
          variants={animationConfig?.layer2Variants}
          style={layerStyle(15)}
        >
          <TextRenderer textData={failData.title} scale={scale} text={prizeText} zIndex={15} />
        </m.div>
      )}

      {/* Subtitle Text (optional) - Layer 2 */}
      {failData.subtitle && prize2Text && (
        <m.div
          key='fail-subtitle'
          initial={initial}
          animate='visible'
          variants={animationConfig?.layer2Variants}
          style={layerStyle(16)}
        >
          <TextRenderer textData={failData.subtitle} scale={scale} text={prize2Text} zIndex={16} />
        </m.div>
      )}

      {/* Countdown to Next Draw - Layer 2 */}
      <m.div
        key='fail-countdown'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer2Variants}
        style={layerStyle(10)}
      >
        <CountdownRenderer
          countdown={failData.countdown}
          glyphUrls={assets.countdownGlyphs}
          backgroundUrl={assets.countdownBackgrounds.fail}
          scale={scale}
          remainingSeconds={countdownSeconds}
          animate={true}
          backgroundZIndex={5}
          digitsZIndex={10}
        />
      </m.div>

      {/* Winners List - Layer 2 */}
      <m.div
        key='fail-winners'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer2Variants}
        style={layerStyle(30)}
      >
        <WinnersListRenderer
          winnersList={failData.winnersList}
          headerBackgroundUrl={assets.winnersListBackgrounds.fail.header}
          entryBackgroundUrl={assets.winnersListBackgrounds.fail.entry}
          scale={scale}
          winners={winners}
          zIndex={30}
        />
      </m.div>

      {/* Button - Layer 3 */}
      <m.div
        key='fail-button'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer3Variants}
        style={layerStyle(40)}
      >
        <ButtonRenderer
          data-testid='fail-mode-renderer-button-click'
          button={failData.button}
          currentState={effectiveButtonState}
          scale={scale}
          buttonText={buttonText}
          onMouseEnter={onButtonMouseEnter}
          onMouseLeave={onButtonMouseLeave}
          onClick={onButtonClick}
        />
      </m.div>
    </>
  )
}
