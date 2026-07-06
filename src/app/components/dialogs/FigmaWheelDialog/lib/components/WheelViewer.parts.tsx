import { m } from 'motion/react'
import type { RevealAnimation } from '@/app/animations/revealAnimations'
import type { PrizeTableItem } from '@/app/types/random-reward'
import { sx } from '@/shared/utils/sx'
import type { ButtonSpinState, ComponentVisibility, ExtractedAssets, HeaderState, WheelState } from '../types'
import {
  BackgroundRenderer,
  ButtonSpinRenderer,
  HeaderRenderer,
  LightsRenderer,
  PointerRenderer,
  SegmentRenderer,
  WheelBgRenderer,
  WheelTopRenderer,
} from './renderers'

interface WheelSpinViewState {
  isSpinning: boolean
  state: WheelState
  targetRotation: number
}

interface WheelViewerLayersProps {
  animation: RevealAnimation | undefined
  assets: ExtractedAssets
  buttonSpinState: ButtonSpinState
  currentButtonImage: string | undefined
  currentHeaderImage: string | undefined
  handleSpin: () => void
  headerState: HeaderState
  prizeItems: PrizeTableItem[] | undefined
  scale: number
  segmentCount: number
  visibility: ComponentVisibility
  wheelSpin: WheelSpinViewState
}

/** Renders wheel visual layers in production z-order. */
export function WheelViewerLayers({
  animation,
  assets,
  buttonSpinState,
  currentButtonImage,
  currentHeaderImage,
  handleSpin,
  headerState,
  prizeItems,
  scale,
  segmentCount,
  visibility,
  wheelSpin,
}: WheelViewerLayersProps) {
  const wheelData = assets.wheelData

  return (
    <>
      {visibility.background ? (
        <div style={sx({ position: 'absolute', inset: 0, zIndex: 0 })}>
          <BackgroundRenderer
            backgroundImage={assets.backgroundImage}
            scale={scale}
            frameWidth={wheelData.frameSize.width}
            frameHeight={wheelData.frameSize.height}
          />
        </div>
      ) : null}
      <WheelBackgroundLayer animation={animation} assets={assets} scale={scale} visibility={visibility} />
      <WheelSegmentsLayer
        assets={assets}
        animation={animation}
        prizeItems={prizeItems}
        scale={scale}
        segmentCount={segmentCount}
        visibility={visibility}
        wheelSpin={wheelSpin}
      />
      <WheelHeaderLayer
        animation={animation}
        currentHeaderImage={currentHeaderImage}
        headerState={headerState}
        scale={scale}
        visibility={visibility}
        wheelData={wheelData}
      />
      <WheelTopLayer
        animation={animation}
        image={assets.wheelTop1Image}
        layerNumber={1}
        scale={scale}
        visibility={visibility.wheelTop1}
        wheelTop={wheelData.wheelTop1}
        zIndex={40}
      />
      <WheelTopLayer
        animation={animation}
        image={assets.wheelTop2Image}
        layerNumber={2}
        scale={scale}
        visibility={visibility.wheelTop2}
        wheelTop={wheelData.wheelTop2}
        zIndex={50}
      />
      <WheelLightsLayer
        animation={animation}
        scale={scale}
        visibility={visibility}
        wheelSpin={wheelSpin}
        wheelData={wheelData}
      />
      <WheelButtonLayer
        animation={animation}
        buttonSpinState={buttonSpinState}
        currentButtonImage={currentButtonImage}
        handleSpin={handleSpin}
        scale={scale}
        visibility={visibility}
        wheelSpin={wheelSpin}
        wheelData={wheelData}
      />
      <WheelPointerLayer animation={animation} assets={assets} scale={scale} visibility={visibility} />
    </>
  )
}

function WheelBackgroundLayer({
  animation,
  assets,
  scale,
  visibility,
}: {
  animation: RevealAnimation | undefined
  assets: ExtractedAssets
  scale: number
  visibility: ComponentVisibility
}) {
  if (!visibility.wheelBg) return null

  return (
    <m.div variants={animation?.layer2Variants} style={sx({ position: 'absolute', width: 0, height: 0, zIndex: 10 })}>
      <WheelBgRenderer wheelBg={assets.wheelData.wheelBg} wheelBgImage={assets.wheelBgImage} scale={scale} />
    </m.div>
  )
}

function WheelSegmentsLayer({
  animation,
  assets,
  prizeItems,
  scale,
  segmentCount,
  visibility,
  wheelSpin,
}: {
  animation: RevealAnimation | undefined
  assets: ExtractedAssets
  prizeItems: PrizeTableItem[] | undefined
  scale: number
  segmentCount: number
  visibility: ComponentVisibility
  wheelSpin: WheelSpinViewState
}) {
  if (!visibility.segments) return null

  const { wheelData } = assets
  return (
    <m.div
      variants={animation?.layer2Variants}
      style={sx({ position: 'absolute', inset: 0, zIndex: 20, pointerEvents: 'none' })}
    >
      <SegmentRenderer
        segments={wheelData.segments}
        center={wheelData.center}
        segmentCount={segmentCount}
        scale={scale}
        wheelState={wheelSpin.state}
        targetRotation={wheelSpin.targetRotation}
        prizeItems={prizeItems}
        prizeIcons={{
          gc: assets.rewardsPrizeImages?.gc,
          sc: assets.rewardsPrizeImages?.sc,
          purchase: assets.rewardsPrizeImages?.purchase,
        }}
        fontFamily='Ubuntu, sans-serif'
        fontWeight={700}
        frameWidth={wheelData.frameSize.width}
        frameHeight={wheelData.frameSize.height}
      />
    </m.div>
  )
}

function WheelHeaderLayer({
  animation,
  currentHeaderImage,
  headerState,
  scale,
  visibility,
  wheelData,
}: {
  animation: RevealAnimation | undefined
  currentHeaderImage: string | undefined
  headerState: HeaderState
  scale: number
  visibility: ComponentVisibility
  wheelData: ExtractedAssets['wheelData']
}) {
  if (!visibility.header || !wheelData.header) return null

  return (
    <m.div variants={animation?.layer1Variants} style={sx({ position: 'absolute', width: 0, height: 0, zIndex: 30 })}>
      <HeaderRenderer
        header={wheelData.header}
        currentState={headerState}
        scale={scale}
        headerImage={currentHeaderImage}
      />
    </m.div>
  )
}

function WheelTopLayer({
  animation,
  image,
  layerNumber,
  scale,
  visibility,
  wheelTop,
  zIndex,
}: {
  animation: RevealAnimation | undefined
  image: string | undefined
  layerNumber: 1 | 2
  scale: number
  visibility: boolean
  wheelTop: ExtractedAssets['wheelData']['wheelTop1']
  zIndex: number
}) {
  if (!visibility) return null

  return (
    <m.div variants={animation?.layer2Variants} style={sx({ position: 'absolute', width: 0, height: 0, zIndex })}>
      <WheelTopRenderer wheelTop={wheelTop} wheelTopImage={image} scale={scale} layerNumber={layerNumber} />
    </m.div>
  )
}

function WheelLightsLayer({
  animation,
  scale,
  visibility,
  wheelData,
  wheelSpin,
}: {
  animation: RevealAnimation | undefined
  scale: number
  visibility: ComponentVisibility
  wheelData: ExtractedAssets['wheelData']
  wheelSpin: WheelSpinViewState
}) {
  if (!visibility.lights) return null

  return (
    <m.div
      variants={animation?.layer3Variants}
      style={sx({ position: 'absolute', inset: 0, zIndex: 60, pointerEvents: 'none' })}
    >
      <LightsRenderer
        lights={wheelData.lights}
        center={wheelData.center}
        scale={scale}
        isSpinning={wheelSpin.isSpinning}
      />
    </m.div>
  )
}

function WheelButtonLayer({
  animation,
  buttonSpinState,
  currentButtonImage,
  handleSpin,
  scale,
  visibility,
  wheelData,
  wheelSpin,
}: {
  animation: RevealAnimation | undefined
  buttonSpinState: ButtonSpinState
  currentButtonImage: string | undefined
  handleSpin: () => void
  scale: number
  visibility: ComponentVisibility
  wheelData: ExtractedAssets['wheelData']
  wheelSpin: WheelSpinViewState
}) {
  if (!visibility.buttonSpin || !wheelData.buttonSpin) return null

  return (
    <m.div variants={animation?.layer3Variants} style={sx({ position: 'absolute', width: 0, height: 0, zIndex: 70 })}>
      <ButtonSpinRenderer
        buttonSpin={wheelData.buttonSpin}
        currentState={buttonSpinState}
        buttonImage={currentButtonImage}
        scale={scale}
        onSpin={handleSpin}
        isSpinning={wheelSpin.isSpinning}
      />
    </m.div>
  )
}

function WheelPointerLayer({
  animation,
  assets,
  scale,
  visibility,
}: {
  animation: RevealAnimation | undefined
  assets: ExtractedAssets
  scale: number
  visibility: ComponentVisibility
}) {
  if (!visibility.pointer) return null

  return (
    <m.div variants={animation?.layer3Variants} style={sx({ position: 'absolute', width: 0, height: 0, zIndex: 80 })}>
      <PointerRenderer pointer={assets.wheelData.pointer} pointerImage={assets.pointerImage} scale={scale} />
    </m.div>
  )
}
