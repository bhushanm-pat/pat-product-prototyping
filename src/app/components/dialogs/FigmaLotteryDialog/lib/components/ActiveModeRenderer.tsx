/**
 * ActiveModeRenderer - Lottery Active Mode Display
 *
 * Renders the "collecting tickets" state of the lottery.
 * Shows countdown timer, prize text, ticket panels with progress bars,
 * optional prize row, and action button.
 *
 * This is the default/initial mode when a lottery is running.
 */

import { ButtonRenderer } from '@/app/components/dialogs/FigmaQuestDialog/lib/components/renderers/ButtonRenderer'
import { sx } from '@/shared/utils/sx'
import { m } from 'motion/react'
import React from 'react'
import { ModeBackgroundImage, ModeHeader, type ModeRendererProps } from './lotteryModeTypes'
import { CountdownRenderer } from './renderers/CountdownRenderer'
import { PrizeRowRenderer } from './renderers/PrizeRowRenderer'
import { TextRenderer } from './renderers/TextRenderer'
import { TicketPanelRenderer } from './renderers/TicketPanelRenderer'

/** Shared style for animated layer wrappers */
const layerStyle = (zIndex: number) =>
  sx({ position: 'absolute', zIndex, width: '100%', height: '100%', pointerEvents: 'none' })

/**
 * ActiveModeRenderer Component
 *
 * @param props - Shared mode renderer props (destructures only active-mode fields)
 */
export const ActiveModeRenderer: React.FC<ModeRendererProps> = ({
  lotteryData,
  assets,
  scale,
  hasPlayed,
  animationConfig,
  prizeText,
  prize2Text,
  ticketCount,
  goldenTicketCount,
  ticketProgress,
  goldenTicketProgress,
  nextTicketText,
  nextGoldenTicketText,
  countdownSeconds,
  onCountdownComplete,
  availablePrizes,
  buttonText,
  effectiveButtonState,
  onButtonMouseEnter,
  onButtonMouseLeave,
  onButtonClick,
}) => {
  const activeData = lotteryData.modes.active
  const initial = hasPlayed ? 'visible' : 'hidden'

  return (
    <>
      {/* Background - NOT animated */}
      <ModeBackgroundImage
        background={activeData.background}
        backgroundUrl={assets.modeBackgrounds.active}
        alt='Lottery active background'
        scale={scale}
      />

      {/* Header (optional) - Layer 1 */}
      <m.div
        key='active-header'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer1Variants}
        style={layerStyle(50)}
      >
        <ModeHeader header={activeData.header} headerUrl={assets.headers?.active} scale={scale} />
      </m.div>

      {/* Countdown Timer - Layer 2 */}
      <m.div
        key='active-countdown'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer2Variants}
        style={layerStyle(10)}
      >
        <CountdownRenderer
          countdown={activeData.countdown}
          glyphUrls={assets.countdownGlyphs}
          backgroundUrl={assets.countdownBackgrounds.active}
          scale={scale}
          remainingSeconds={countdownSeconds}
          animate={true}
          backgroundZIndex={5}
          digitsZIndex={10}
          onCountdownComplete={onCountdownComplete}
        />
      </m.div>

      {/* Title Text (optional) - Layer 2 */}
      {activeData.title && (
        <m.div
          key='active-title'
          initial={initial}
          animate='visible'
          variants={animationConfig?.layer2Variants}
          style={layerStyle(15)}
        >
          <TextRenderer textData={activeData.title} scale={scale} text={prizeText} zIndex={15} />
        </m.div>
      )}

      {/* Subtitle Text (optional) - Layer 2 */}
      {activeData.subtitle && prize2Text && (
        <m.div
          key='active-subtitle'
          initial={initial}
          animate='visible'
          variants={animationConfig?.layer2Variants}
          style={layerStyle(16)}
        >
          <TextRenderer textData={activeData.subtitle} scale={scale} text={prize2Text} zIndex={16} />
        </m.div>
      )}

      {/* Prizerow (optional) - Layer 2 */}
      {activeData.prizerow && lotteryData.meta?.prizeitem && availablePrizes.length > 0 && (
        <m.div
          key='active-prizerow'
          initial={initial}
          animate='visible'
          variants={animationConfig?.layer2Variants}
          style={layerStyle(18)}
        >
          <PrizeRowRenderer
            prizerow={activeData.prizerow}
            prizeitemMeta={lotteryData.meta.prizeitem}
            prizes={availablePrizes}
            scale={scale}
            zIndex={18}
            prizeitemBackgroundUrl={assets.prizeitemBackground}
            prizeIcons={assets.prizeIcons}
          />
        </m.div>
      )}

      {/* Regular Ticket Panel - Layer 2 */}
      <m.div
        key='active-tickets-normal'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer2Variants}
        style={layerStyle(20)}
      >
        <TicketPanelRenderer
          ticketPanel={activeData.ticketsNormal}
          backgroundUrl={assets.ticketBackgrounds.normal}
          scale={scale}
          count={ticketCount}
          progressPercent={ticketProgress}
          nextText={nextTicketText}
          zIndex={20}
        />
      </m.div>

      {/* Golden Ticket Panel - Layer 2 */}
      <m.div
        key='active-tickets-golden'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer2Variants}
        style={layerStyle(21)}
      >
        <TicketPanelRenderer
          ticketPanel={activeData.ticketsGolden}
          backgroundUrl={assets.ticketBackgrounds.golden}
          scale={scale}
          count={goldenTicketCount}
          progressPercent={goldenTicketProgress}
          nextText={nextGoldenTicketText}
          zIndex={20}
        />
      </m.div>

      {/* Button - Layer 3 */}
      <m.div
        key='active-button'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer3Variants}
        style={layerStyle(40)}
      >
        <ButtonRenderer
          data-testid='active-mode-renderer-button-click'
          button={activeData.button}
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
