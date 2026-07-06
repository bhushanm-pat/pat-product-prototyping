/**
 * DrawModeRenderer - Lottery Draw Mode Display
 *
 * Renders the slot machine draw animation state.
 * Shows spinning slot icons, compact ticket panels, optional prize row,
 * and a shake animation on lose results.
 */

import { sx } from '@/shared/utils/sx'
import { m } from 'motion/react'
import React from 'react'
import { shakeVariants } from './lotteryAnimationVariants'
import { ModeBackgroundImage, ModeHeader, type ModeRendererProps } from './lotteryModeTypes'
import { DrawSlotMachineRenderer } from './renderers/DrawSlotMachineRenderer'
import { PrizeRowRenderer } from './renderers/PrizeRowRenderer'
import { TextRenderer } from './renderers/TextRenderer'
import { TicketPanelCompactRenderer } from './renderers/TicketPanelRenderer'

/** Shared style for animated layer wrappers */
const layerStyle = (zIndex: number) =>
  sx({ position: 'absolute', zIndex, width: '100%', height: '100%', pointerEvents: 'none' })

/**
 * DrawModeRenderer Component
 *
 * @param props - Shared mode renderer props (destructures only draw-mode fields)
 */
export const DrawModeRenderer: React.FC<ModeRendererProps> = ({
  lotteryData,
  assets,
  scale,
  hasPlayed,
  animationConfig,
  prizeText,
  prize2Text,
  ticketCount,
  goldenTicketCount,
  availablePrizes,
  isDrawAnimating,
  drawTargetResult,
  isLoseResult,
  isShaking,
  onDrawAnimationComplete,
  onStutterComplete,
}) => {
  const drawData = lotteryData.modes.draw
  const initial = hasPlayed ? 'visible' : 'hidden'

  return (
    <>
      {/* Background - NOT animated */}
      <ModeBackgroundImage
        background={drawData.background}
        backgroundUrl={assets.modeBackgrounds.draw}
        alt='Lottery draw background'
        scale={scale}
      />

      {/* Header (optional) - Layer 1 */}
      <m.div
        key='draw-header'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer1Variants}
        style={layerStyle(50)}
      >
        <ModeHeader header={drawData.header} headerUrl={assets.headers?.draw} scale={scale} />
      </m.div>

      {/* Title Text (optional) - Layer 2 */}
      {drawData.title && (
        <m.div
          key='draw-title'
          initial={initial}
          animate='visible'
          variants={animationConfig?.layer2Variants}
          style={layerStyle(15)}
        >
          <TextRenderer textData={drawData.title} scale={scale} text={prizeText} zIndex={15} />
        </m.div>
      )}

      {/* Subtitle Text (optional) - Layer 2 */}
      {drawData.subtitle && prize2Text && (
        <m.div
          key='draw-subtitle'
          initial={initial}
          animate='visible'
          variants={animationConfig?.layer2Variants}
          style={layerStyle(16)}
        >
          <TextRenderer textData={drawData.subtitle} scale={scale} text={prize2Text} zIndex={16} />
        </m.div>
      )}

      {/* Prizerow (optional) - Layer 2 */}
      {drawData.prizerow && lotteryData.meta?.prizeitem && availablePrizes.length > 0 && (
        <m.div
          key='draw-prizerow'
          initial={initial}
          animate='visible'
          variants={animationConfig?.layer2Variants}
          style={layerStyle(18)}
        >
          <PrizeRowRenderer
            prizerow={drawData.prizerow}
            prizeitemMeta={lotteryData.meta.prizeitem}
            prizes={availablePrizes}
            scale={scale}
            zIndex={18}
            prizeitemBackgroundUrl={assets.prizeitemBackground}
            prizeIcons={assets.prizeIcons}
          />
        </m.div>
      )}

      {/* Slot Machine - Layer 2 with shake animation on lose */}
      <m.div
        key='draw-slotmachine'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer2Variants}
        style={layerStyle(10)}
      >
        <m.div
          variants={shakeVariants}
          initial='idle'
          animate={isShaking ? 'shake' : 'idle'}
          style={sx({ width: '100%', height: '100%' })}
        >
          <DrawSlotMachineRenderer
            draw={drawData.draw}
            glyphUrls={assets.drawGlyphs}
            backgroundUrl={assets.drawBackground}
            scale={scale}
            isAnimating={isDrawAnimating}
            targetResult={drawTargetResult}
            isLoseResult={isLoseResult}
            onAnimationComplete={onDrawAnimationComplete}
            onStutterComplete={onStutterComplete}
            backgroundZIndex={5}
            iconsZIndex={10}
          />
        </m.div>
      </m.div>

      {/* Compact Ticket Panels - Layer 2 */}
      <m.div
        key='draw-tickets-normal'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer2Variants}
        style={layerStyle(20)}
      >
        <TicketPanelCompactRenderer
          ticketPanel={drawData.ticketsNormalCompact}
          backgroundUrl={assets.ticketBackgrounds.normalCompact}
          scale={scale}
          count={ticketCount}
          zIndex={20}
        />
      </m.div>

      <m.div
        key='draw-tickets-golden'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer2Variants}
        style={layerStyle(21)}
      >
        <TicketPanelCompactRenderer
          ticketPanel={drawData.ticketsGoldenCompact}
          backgroundUrl={assets.ticketBackgrounds.goldenCompact}
          scale={scale}
          count={goldenTicketCount}
          zIndex={20}
        />
      </m.div>
    </>
  )
}
