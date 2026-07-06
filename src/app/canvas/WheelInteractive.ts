/**
 * WheelInteractive Class - Ported from production @patrianna-ui-external/wheel-of-fortune
 *
 * Extends Wheel with spin animation, user interaction, and celebration effects.
 */

import type { WheelInteractiveProps, WheelInteractiveHandlers } from './types'
import Wheel from './Wheel'
import { logger } from '@/shared/logger'
import {
  createCombinedWheelAnimation,
  createWheelFadeAnimation,
  createWheelLightsAnimation,
  createWheelPointerAnimation,
  createWheelSpinAnimation,
} from './wheelInteractiveAnimations'
import type { WheelAnimationState } from './wheelInteractiveHelpers'
import { deriveFocusedSpinCompletionState } from './wheelInteractiveMotion'
import { wireWheelInteractionEvents } from './wheelInteractiveEvents'

export default class WheelInteractive extends Wheel {
  private animationState: WheelAnimationState = {
    rotationAngle: 0,
    fadeProgress: 0,
    pointerShift: 0,
    lights: {},
  }

  animationConfig = {
    spin: {
      spinsPerSec: 1.25,
      timeS1: 2500,
      timeS3: 2500,
      vfCoef: 0, // 0 <= vfCoef <= 1; vf - final velocity; vf = vfCoef * vi(spinsPerSec)
    },
    fade: {
      time: 400,
    },
    pointer: {
      time: 500,
    },
    lights: {
      groupDuration: 1300,
      groupDelay: 350,
      groupLen: 3,
    },
  }

  private getAnimationState = () => this.animationState

  private drawAnimationState = (state: WheelAnimationState) => {
    this.draw(state)
  }

  private getWinIndex = () => this.contentData.winIndex

  private setFadeProgress = (fadeProgress: number) => {
    this.animationState.fadeProgress = fadeProgress
  }

  private setRotationAngle = (rotationAngle: number) => {
    this.animationState.rotationAngle = rotationAngle
  }

  private warnSpinAnimationError = (message: string, error: unknown) => {
    logger.warn(message, error)
  }

  private createLightsAnimation() {
    const { getRandomIntInclusive } = WheelInteractive.helpers
    return createWheelLightsAnimation({
      lightCount: this.config.lights,
      config: this.animationConfig.lights,
      getRandomIntInclusive,
    })
  }

  private createAnimation({ onAnimationEnd, onSpinStart, getWinnerAsync }: WheelInteractiveHandlers) {
    const { createAnimation, delay, getBezierEasing } = WheelInteractive.helpers
    const pointerAnimation = createWheelPointerAnimation({
      config: this.animationConfig.pointer,
      shift: this.metrics.pointer.shift,
    })
    const lightsAnimation = this.createLightsAnimation()
    const finalAnimation = createCombinedWheelAnimation({
      animationInputs: [lightsAnimation, pointerAnimation],
      createAnimation,
      getAnimationState: this.getAnimationState,
      draw: this.drawAnimationState,
    })
    const fadeAnimation = createWheelFadeAnimation({
      config: this.animationConfig.fade,
      createAnimation,
      getBezierEasing,
      getAnimationState: this.getAnimationState,
      getWinIndex: this.getWinIndex,
      setFadeProgress: this.setFadeProgress,
      draw: this.drawAnimationState,
      onAnimationEnd: () => {
        this.animationState.stage = 's3'
        finalAnimation.play()
        onAnimationEnd?.()
      },
    })
    const spinAnimation = createWheelSpinAnimation({
      config: this.animationConfig.spin,
      segmentsLength: this.contentData.segments.length,
      contentData: this.contentData,
      createAnimation,
      getBezierEasing,
      delay,
      warn: this.warnSpinAnimationError,
      getAnimationState: this.getAnimationState,
      setRotationAngle: this.setRotationAngle,
      draw: this.drawAnimationState,
      onAnimationEnd: () => {
        this.animationState.stage = 's2'
        fadeAnimation.play()
      },
      getWinnerAsync,
    })

    const cleanUp = () => {
      spinAnimation.kill()
      fadeAnimation.kill()
      finalAnimation.kill()
    }

    return {
      start: () => {
        this.animationState.stage = 's1'
        onSpinStart?.()
        void spinAnimation.play()
      },
      onLeaveTab: () => {
        // abort the spin stage
        if (this.animationState.stage === 's1') {
          spinAnimation.kill()
        }
      },
      onFocusTab: () => {
        // skip no spin stage
        if (this.animationState.stage !== 's1') {
          return
        }

        if (typeof this.contentData.winIndex === 'number') {
          // set final state
          const segmentLen = this.contentData.segments.length
          this.animationState = deriveFocusedSpinCompletionState({
            currentState: this.animationState,
            segmentsLength: segmentLen,
            winIndex: this.contentData.winIndex,
          })
          finalAnimation.play()
          onAnimationEnd?.()
        } else {
          // restart from beginning
          void spinAnimation.play()
        }
      },
      cleanUp,
    }
  }

  private wireEvents(params: WheelInteractiveHandlers) {
    const { isTouchDevice, isPointInCircle } = WheelInteractive.helpers

    wireWheelInteractionEvents(
      {
        node: this.node,
        metrics: this.metrics,
        canvasParams: this.canvasParams,
        isTouchDevice,
        isPointInCircle,
        createAnimation: (handlers) => this.createAnimation(handlers),
        setCleanUpObserver: (cb) => {
          this.setCleanUpObserver(cb)
        },
      },
      params,
    )
  }

  draw(params = this.animationState) {
    // the [this.drawSomething] order matters
    switch (this.animationState.stage) {
      case 's1':
      case 's2':
        // spin/fade
        this.drawContent(params)
        this.drawPointer()
        this.drawButton(params.fadeProgress)

        break
      case 's3':
        // celebration
        this.ctx.clearRect(0, 0, this.canvasParams.w, this.canvasParams.h)

        if (this.config.topBar) {
          this.drawTopBar()
        }
        this.drawBorder()
        this.drawContent(params)

        this.drawLights(params.lights)
        this.drawPointer(params.pointerShift)
        this.drawButton(params.fadeProgress)
        this.drawRewardContent()
        break
      default:
        // static
        super.draw()
    }
  }

  init({ getWinnerAsync, onAnimationEnd, onSpinStart, ...wheelProps }: WheelInteractiveProps) {
    super.init(wheelProps)

    if (!wheelProps.node.id) {
      wheelProps.node.setAttribute('id', 'wow-main-canvas')
    }

    this.wireEvents({ getWinnerAsync, onAnimationEnd, onSpinStart })

    this.draw()
  }
}
