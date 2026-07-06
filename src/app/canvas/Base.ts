/**
 * Base Canvas Class - Ported from production @patrianna-ui-external/wheel-of-fortune
 *
 * Provides canvas setup, utility helpers, and animation primitives.
 */

import bezier from './bezier-easing'
import Animation, { type AnimationParams } from './Animation'
import { createCanvasNodeId, getRandomFloatInclusive, getRandomIntInclusive } from './canvasRandom'

// Extend canvas context with letterSpacing (modern browsers)
declare global {
  interface CanvasRenderingContext2D {
    letterSpacing: string
  }
}

export default class Base {
  ['constructor']!: typeof Base

  static helpers = {
    isChrome: () => {
      return window.navigator.userAgent.indexOf('Chrome') > -1
    },

    isSafari: () => {
      const isChrome = Base.helpers.isChrome()
      return !isChrome && window.navigator.userAgent.indexOf('Safari') > -1
    },

    getRandomIntInclusive,

    getRandomFloatInclusive,

    delay: (time: number) => new Promise((res) => setTimeout(res, time)),

    toRad: (degrees: number) => (degrees * Math.PI) / 180,

    isTouchDevice: () => {
      return 'ontouchstart' in window || navigator.maxTouchPoints > 0
    },

    isPointInCircle: (x: number, y: number, x0: number, y0: number, r: number) => {
      const distPoints = (x - x0) * (x - x0) + (y - y0) * (y - y0)
      return distPoints < r * r
    },

    getBezierEasing: (x1: number, y1: number, x2: number, y2: number) => {
      return bezier(x1, y1, x2, y2)
    },

    createAnimation: (options: AnimationParams) => {
      return Animation.getInstance(options)
    },

    getFontConfig(_font: string, _fs?: number, scaleRatio = 1) {
      let fs = 0
      const font = _font.replace(/\d+(\.\d+)?(?=px)/, (match) => {
        const computed = +match * window.devicePixelRatio * scaleRatio
        fs = _fs ?? (Number.isFinite(computed) ? computed : 0)
        return String(fs)
      })

      return {
        fs,
        font,
      }
    },
  }

  ctx!: CanvasRenderingContext2D
  node!: HTMLCanvasElement

  canvasParams = {
    dpr: typeof window !== 'undefined' ? window.devicePixelRatio : 1,
    w: 0,
    h: 0,
  }

  constructor(node?: HTMLCanvasElement, options?: { width: number; height: number }) {
    if (node) {
      this.setCanvasParams(node, options)
    }
  }

  protected setCanvasParams(node: HTMLCanvasElement, options?: { width: number; height: number }) {
    const { width, height } = options || node
    const dpr = this.canvasParams.dpr

    this.canvasParams.w = width * dpr
    this.canvasParams.h = height * dpr

    this.node = node
    this.node.setAttribute('width', String(this.canvasParams.w))
    this.node.setAttribute('height', String(this.canvasParams.h))

    // considered to use this node only with 2d context
    this.ctx = node.getContext('2d') as CanvasRenderingContext2D
  }

  protected setCleanUpObserver(cb: () => void, timer = 1000) {
    const nodeId = this.node.id || createCanvasNodeId()

    if (!this.node.id) {
      this.node.setAttribute('id', nodeId)
    }

    // clean up if node is dismounted
    const intervalId = setInterval(() => {
      // Check if canvas is still in DOM
      if (!document.getElementById(nodeId)) {
        cb()
        clearInterval(intervalId)
      }
    }, timer)
  }
}
