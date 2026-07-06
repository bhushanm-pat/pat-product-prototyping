import { m } from 'motion/react'
import type { RevealAnimation } from '@/app/animations/types'
import type { ButtonComponent, ButtonState } from '@/app/components/dialogs/FigmaQuestDialog/lib/types'
import { ButtonRenderer } from '@/app/components/dialogs/FigmaQuestDialog/lib/components/renderers/ButtonRenderer'
import { TimerRenderer } from '@/app/components/dialogs/FigmaQuestDialog/lib/components/renderers/TimerRenderer'
import { sx } from '@/shared/utils/sx'
import type { RewardAssignments } from '../utils/rewardPreview'
import type {
  ChainOfferButtonComponent,
  ChainOfferExport,
  ExtractedChainOfferAssets,
  HeaderState,
  Offer,
  OfferState,
} from '../types'
import { getChainOfferButtonIconData, getChainOfferButtonText, getHeaderFallbackColor } from './chainOfferViewerModel'
import { ForegroundOverlay } from './renderers/ForegroundOverlay'
import { OfferRenderer } from './renderers/OfferRenderer'
import { RewardOverlay } from './renderers/RewardOverlay'

interface ChainOfferViewerLayersProps {
  animationConfig: RevealAnimation | undefined
  assets: ExtractedChainOfferAssets
  buttonStates: Record<string, ButtonState>
  chainOfferData: ChainOfferExport
  cycleHeaderState: () => void
  cycleOfferState: (offerKey: string) => void
  externalButtonLabels: Record<string, string> | undefined
  handleButtonClick: (offerKey: string) => void
  handleButtonMouseEnter: (offerKey: string) => void
  handleButtonMouseLeave: (offerKey: string) => void
  hasForeground: boolean
  hasRewardData: boolean
  headerState: HeaderState
  offerStates: Record<string, OfferState>
  rewardAssignments: RewardAssignments
  scale: number
  showForeground: boolean
  showRewards: boolean
  slotCount: number
  timerText: string | undefined
  visibleButtons: ChainOfferButtonComponent[]
  visibleOffers: Offer[]
}

/** Renders timer, header, offers, and buttons for the scaled chain-offer canvas. */
export function ChainOfferViewerLayers({
  animationConfig,
  assets,
  buttonStates,
  chainOfferData,
  cycleHeaderState,
  cycleOfferState,
  externalButtonLabels,
  handleButtonClick,
  handleButtonMouseEnter,
  handleButtonMouseLeave,
  hasForeground,
  hasRewardData,
  headerState,
  offerStates,
  rewardAssignments,
  scale,
  showForeground,
  showRewards,
  slotCount,
  timerText,
  visibleButtons,
  visibleOffers,
}: ChainOfferViewerLayersProps) {
  return (
    <>
      <ChainOfferTimerLayer
        animationConfig={animationConfig}
        chainOfferData={chainOfferData}
        scale={scale}
        timerText={timerText}
      />
      <ChainOfferHeaderLayer
        animationConfig={animationConfig}
        assets={assets}
        chainOfferData={chainOfferData}
        cycleHeaderState={cycleHeaderState}
        headerState={headerState}
        scale={scale}
      />
      {visibleOffers.map((offer) => (
        <ChainOfferSlotLayer
          key={offer.offerKey}
          animationConfig={animationConfig}
          assets={assets}
          cycleOfferState={cycleOfferState}
          hasForeground={hasForeground}
          hasRewardData={hasRewardData}
          offer={offer}
          offerState={offerStates[offer.offerKey] ?? 'Locked'}
          rewardAssignments={rewardAssignments}
          scale={scale}
          showForeground={showForeground}
          showRewards={showRewards}
          slotCount={slotCount}
        />
      ))}
      {visibleButtons.map((button) => (
        <ChainOfferButtonLayer
          key={`button-${button.offerKey}`}
          animationConfig={animationConfig}
          assets={assets}
          button={button}
          buttonState={buttonStates[button.offerKey] ?? 'disabled'}
          externalButtonLabels={externalButtonLabels}
          handleButtonClick={handleButtonClick}
          handleButtonMouseEnter={handleButtonMouseEnter}
          handleButtonMouseLeave={handleButtonMouseLeave}
          offerState={offerStates[button.offerKey] ?? 'Locked'}
          scale={scale}
        />
      ))}
    </>
  )
}

function ChainOfferSlotLayer({
  animationConfig,
  assets,
  cycleOfferState,
  hasForeground,
  hasRewardData,
  offer,
  offerState,
  rewardAssignments,
  scale,
  showForeground,
  showRewards,
  slotCount,
}: {
  animationConfig: RevealAnimation | undefined
  assets: ExtractedChainOfferAssets
  cycleOfferState: (offerKey: string) => void
  hasForeground: boolean
  hasRewardData: boolean
  offer: Offer
  offerState: OfferState
  rewardAssignments: RewardAssignments
  scale: number
  showForeground: boolean
  showRewards: boolean
  slotCount: number
}) {
  const offerImageSet = assets.offerImages[offer.offerKey]
  if (!offerImageSet) return null
  const offerImage = offerImageSet[offerState]
  const bounds = offer.stateBounds[offerState]
  const transformOrigin = `${String(bounds.x * scale)}px ${String(bounds.y * scale)}px`

  return (
    <m.div
      data-testid={`chain-offer-slot-${offer.offerKey}`}
      variants={animationConfig?.layer2Variants}
      style={sx({
        position: 'relative',
        zIndex: 10,
        width: 0,
        height: 0,
        transformOrigin,
      })}
    >
      <OfferRenderer
        offer={offer}
        currentState={offerState}
        scale={scale}
        offerImage={offerImage}
        onCycleState={cycleOfferState}
      />
      {showForeground && hasForeground ? (
        <ForegroundOverlay
          offerKey={offer.offerKey}
          offerState={offerState}
          offer={offer}
          assets={assets}
          scale={scale}
        />
      ) : null}
      {hasRewardData ? (
        <RewardOverlay
          offerKey={offer.offerKey}
          offer={offer}
          assets={assets}
          scale={scale}
          slotCount={slotCount}
          assignments={rewardAssignments}
          showRewards={showRewards}
        />
      ) : null}
    </m.div>
  )
}

function ChainOfferHeaderLayer({
  animationConfig,
  assets,
  chainOfferData,
  cycleHeaderState,
  headerState,
  scale,
}: {
  animationConfig: RevealAnimation | undefined
  assets: ExtractedChainOfferAssets
  chainOfferData: ChainOfferExport
  cycleHeaderState: () => void
  headerState: HeaderState
  scale: number
}) {
  if (!chainOfferData.header) return null

  const headerImage = assets.headerImages?.[headerState]
  const bounds = chainOfferData.header.stateBounds[headerState]
  const transformOrigin = `${String(bounds.x * scale)}px ${String(bounds.y * scale)}px`
  const rotation = bounds.rotation != null && bounds.rotation !== 0 ? `rotate(${String(bounds.rotation)}deg)` : ''
  const cssVariables: Record<string, string> = {
    '--header-left': `${String(bounds.x * scale)}px`,
    '--header-top': `${String(bounds.y * scale)}px`,
    '--header-width': `${String(bounds.w * scale)}px`,
    '--header-height': `${String(bounds.h * scale)}px`,
    '--header-transform': `translate(-50%, -50%) ${rotation}`.trim(),
    '--header-fallback-bg': getHeaderFallbackColor(headerState),
    '--header-fallback-font-size': `${String(Math.max(14, bounds.w * scale * 0.06))}px`,
  }

  return (
    <m.div
      variants={animationConfig?.layer1Variants}
      style={sx({
        position: 'relative',
        zIndex: 20,
        width: 0,
        height: 0,
        transformOrigin,
      })}
    >
      <div
        data-testid='chain-offer-viewer-cycle-header-state'
        className='chainoffer-header-component'
        style={cssVariables}
        onClick={cycleHeaderState}
        title={`Header (${headerState})`}
        role='button'
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            cycleHeaderState()
          }
        }}
      >
        {headerImage ? (
          <img
            src={headerImage}
            alt={`Header - ${headerState}`}
            className='chainoffer-header-image'
            draggable={false}
          />
        ) : (
          <div className='chainoffer-header-fallback'>
            Header
            <br />
            {headerState}
          </div>
        )}
      </div>
    </m.div>
  )
}

function ChainOfferTimerLayer({
  animationConfig,
  chainOfferData,
  scale,
  timerText,
}: {
  animationConfig: RevealAnimation | undefined
  chainOfferData: ChainOfferExport
  scale: number
  timerText: string | undefined
}) {
  if (!chainOfferData.timer) return null

  const { position } = chainOfferData.timer
  const transformOrigin = `${String(position.x * scale)}px ${String(position.y * scale)}px`

  return (
    <m.div
      data-testid='chain-offer-timer'
      variants={animationConfig?.layer1Variants}
      style={sx({
        position: 'relative',
        zIndex: 25,
        width: 0,
        height: 0,
        transformOrigin,
      })}
    >
      <TimerRenderer timer={chainOfferData.timer} scale={scale} timerText={timerText} />
    </m.div>
  )
}

function ChainOfferButtonLayer({
  animationConfig,
  assets,
  button,
  buttonState,
  externalButtonLabels,
  handleButtonClick,
  handleButtonMouseEnter,
  handleButtonMouseLeave,
  offerState,
  scale,
}: {
  animationConfig: RevealAnimation | undefined
  assets: ExtractedChainOfferAssets
  button: ChainOfferButtonComponent
  buttonState: ButtonState
  externalButtonLabels: Record<string, string> | undefined
  handleButtonClick: (offerKey: string) => void
  handleButtonMouseEnter: (offerKey: string) => void
  handleButtonMouseLeave: (offerKey: string) => void
  offerState: OfferState
  scale: number
}) {
  const { offerKey, position } = button
  const transformOrigin = `${String(position.x * scale)}px ${String(position.y * scale)}px`
  const iconData = getChainOfferButtonIconData(offerKey, buttonState, assets.buttonIcons, button.icons)
  const buttonComponent: ButtonComponent = {
    position: button.position,
    stateStyles: {
      default: button.stateStyles.default,
      disabled: button.stateStyles.disabled,
      hover: button.stateStyles.hover,
      active: button.stateStyles.active,
    },
  }
  const buttonText = getChainOfferButtonText(offerState, offerKey, externalButtonLabels)

  return (
    <m.div
      data-testid={`chain-offer-button-wrapper-${offerKey}`}
      variants={animationConfig?.layer2Variants}
      style={sx({
        position: 'relative',
        zIndex: 30,
        width: 0,
        height: 0,
        transformOrigin,
      })}
    >
      <ButtonRenderer
        data-testid={`chain-offer-button-${offerKey}`}
        button={buttonComponent}
        currentState={buttonState}
        scale={scale}
        onMouseEnter={() => {
          handleButtonMouseEnter(offerKey)
        }}
        onMouseLeave={() => {
          handleButtonMouseLeave(offerKey)
        }}
        onClick={() => {
          handleButtonClick(offerKey)
        }}
        buttonText={buttonText}
        icon={iconData}
      />
    </m.div>
  )
}
