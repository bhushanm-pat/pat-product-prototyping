/**
 * WinModeRenderer - Lottery Win Mode Display
 *
 * Renders the "user won" state of the lottery.
 * Shows prize text, optional trophy (1st/2nd/3rd/default),
 * winners list, optional prize row with won prizes, and action button.
 */

import { ButtonRenderer } from '@/app/components/dialogs/FigmaQuestDialog/lib/components/renderers/ButtonRenderer'
import { ImageRenderer } from '@/app/components/dialogs/shared/renderers'
import { sx } from '@/shared/utils/sx'
import { m } from 'motion/react'
import React from 'react'
import type { ExtractedLotteryAssets, LotteryModeWin, TrophyState, Winner } from '../types'
import { ModeBackgroundImage, ModeHeader, type ModeRendererProps } from './lotteryModeTypes'
import { PrizeRowRenderer } from './renderers/PrizeRowRenderer'
import { TextRenderer } from './renderers/TextRenderer'
import { WinnersListRenderer } from './renderers/WinnersListRenderer'

/** Shared style for animated layer wrappers */
const layerStyle = (zIndex: number) =>
  sx({ position: 'absolute', zIndex, width: '100%', height: '100%', pointerEvents: 'none' })

/**
 * Determine trophy state based on user's winning position.
 *
 * @param position - 1-indexed winning position
 * @returns Trophy state key for the appropriate trophy image
 */
function getTrophyState(position: number): TrophyState {
  if (position === 1) return 'first'
  if (position === 2) return 'second'
  if (position === 3) return 'third'
  return 'default'
}

interface WinTrophyLayerProps {
  animationConfig: ModeRendererProps['animationConfig']
  initial: 'hidden' | 'visible'
  scale: number
  trophy: LotteryModeWin['trophy']
  trophyImages: ExtractedLotteryAssets['trophyImages']
  winners: Winner[]
}

function WinTrophyLayer({ animationConfig, initial, scale, trophy, trophyImages, winners }: WinTrophyLayerProps) {
  if (!trophy || !trophyImages) return null

  const currentUserWinner = winners.find((w) => w.isCurrentUser)
  if (!currentUserWinner) return null

  const trophyState = getTrophyState(currentUserWinner.position)
  const trophyData = trophy[trophyState]
  const trophyUrl = trophyImages[trophyState]

  if (!trophyUrl) return null

  return (
    <m.div
      key='win-trophy'
      initial={initial}
      animate='visible'
      variants={animationConfig?.layer2Variants}
      style={layerStyle(19)}
    >
      <ImageRenderer src={trophyUrl} bounds={trophyData} scale={scale} alt={`Trophy ${trophyState}`} zIndex={19} />
    </m.div>
  )
}

/**
 * WinModeRenderer Component
 *
 * @param props - Shared mode renderer props (destructures only win-mode fields)
 */
export const WinModeRenderer: React.FC<ModeRendererProps> = ({
  lotteryData,
  assets,
  scale,
  hasPlayed,
  animationConfig,
  prizeText,
  prize2Text,
  winners,
  userWonPrizes,
  buttonText,
  effectiveButtonState,
  onButtonMouseEnter,
  onButtonMouseLeave,
  onButtonClick,
}) => {
  const winData = lotteryData.modes.win
  const initial = hasPlayed ? 'visible' : 'hidden'

  return (
    <>
      {/* Background - NOT animated */}
      <ModeBackgroundImage
        background={winData.background}
        backgroundUrl={assets.modeBackgrounds.win}
        alt='Lottery win background'
        scale={scale}
      />

      {/* Header (optional) - Layer 1 */}
      <m.div
        key='win-header'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer1Variants}
        style={layerStyle(50)}
      >
        <ModeHeader header={winData.header} headerUrl={assets.headers?.win} scale={scale} />
      </m.div>

      {/* Title Text (optional) - Layer 2 */}
      {winData.title && (
        <m.div
          key='win-title'
          initial={initial}
          animate='visible'
          variants={animationConfig?.layer2Variants}
          style={layerStyle(15)}
        >
          <TextRenderer textData={winData.title} scale={scale} text={prizeText} zIndex={15} />
        </m.div>
      )}

      {/* Subtitle Text (optional) - Layer 2 */}
      {winData.subtitle && prize2Text && (
        <m.div
          key='win-subtitle'
          initial={initial}
          animate='visible'
          variants={animationConfig?.layer2Variants}
          style={layerStyle(16)}
        >
          <TextRenderer textData={winData.subtitle} scale={scale} text={prize2Text} zIndex={16} />
        </m.div>
      )}

      {/* Prizerow (optional) - Layer 2 - shows user's won prizes */}
      {winData.prizerow && lotteryData.meta?.prizeitem && userWonPrizes.length > 0 && (
        <m.div
          key='win-prizerow'
          initial={initial}
          animate='visible'
          variants={animationConfig?.layer2Variants}
          style={layerStyle(18)}
        >
          <PrizeRowRenderer
            prizerow={winData.prizerow}
            prizeitemMeta={lotteryData.meta.prizeitem}
            prizes={userWonPrizes}
            scale={scale}
            zIndex={18}
            prizeitemBackgroundUrl={assets.prizeitemBackground}
            prizeIcons={assets.prizeIcons}
          />
        </m.div>
      )}

      {/* Trophy (optional) - Layer 2 - shows based on user's winning position */}
      <WinTrophyLayer
        animationConfig={animationConfig}
        initial={initial}
        scale={scale}
        trophy={winData.trophy}
        trophyImages={assets.trophyImages}
        winners={winners}
      />

      {/* Winners List - Layer 2 */}
      <m.div
        key='win-winners'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer2Variants}
        style={layerStyle(30)}
      >
        <WinnersListRenderer
          winnersList={winData.winnersList}
          headerBackgroundUrl={assets.winnersListBackgrounds.win.header}
          entryBackgroundUrl={assets.winnersListBackgrounds.win.entry}
          scale={scale}
          winners={winners}
          zIndex={30}
        />
      </m.div>

      {/* Button - Layer 3 */}
      <m.div
        key='win-button'
        initial={initial}
        animate='visible'
        variants={animationConfig?.layer3Variants}
        style={layerStyle(40)}
      >
        <ButtonRenderer
          data-testid='win-mode-renderer-button-click'
          button={winData.button}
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
