/**
 * Animation Class - Ported from production @patrianna-ui-external/wheel-of-fortune
 *
 * RequestAnimationFrame-based animation loop for smooth wheel animations.
 */

export type AnimationParams = {
  draw: (args: AnimationDrawParams) => void
  onEnd?: () => void
  timer?: number
}

export type AnimationDrawParams = { initTime: number; timeDiff: number; progress?: number }
export type AnimationDrawReturn = ReturnType<typeof Animation.getInstance>

type Timeout = ReturnType<typeof setTimeout>

export default class Animation {
  static getInstance(params: AnimationParams) {
    const { play, stop, kill, setInitTime } = new Animation(params)

    return {
      play,
      stop,
      kill,
      setInitTime,
    }
  }

  constructor(params: AnimationParams) {
    this.params = params
  }

  private params: AnimationParams

  private state: {
    rafId: ReturnType<typeof window.requestAnimationFrame> | null
    refreshId: ReturnType<typeof setInterval> | null
    stopIds: Set<Timeout>
    initTimestamp: number
  } = {
    rafId: null,
    refreshId: null,
    stopIds: new Set(),
    initTimestamp: 0,
  }

  private loop = () => {
    const timeDiff = Date.now() - this.state.initTimestamp
    const progress = this.params.timer != null && this.params.timer > 0 ? timeDiff / this.params.timer : undefined

    this.params.draw({
      initTime: this.state.initTimestamp,
      timeDiff,
      progress: progress != null && progress > 1 ? 1 : progress,
    })

    this.state.rafId = window.requestAnimationFrame(this.loop)
  }

  play = () => {
    this.state.initTimestamp = Date.now()
    this.loop()

    if (this.params.timer != null && this.params.timer > 0) {
      const stopId = setTimeout(() => {
        this.state.stopIds.delete(stopId)
        this.stop()
      }, this.params.timer)
      this.state.stopIds.add(stopId)
    } else {
      // refresh the infinite animation once per 5min
      // to optimize calculations with growing [timeDiff]
      this.state.refreshId = setInterval(this.setInitTime, 3e5)
    }

    return this.stop
  }

  kill = () => {
    const isStopped = this.state.rafId != null

    window.cancelAnimationFrame(this.state.rafId as number)
    this.state.rafId = null
    clearInterval(this.state.refreshId as Timeout)
    this.state.refreshId = null
    this.state.stopIds.forEach((stopId) => {
      clearTimeout(stopId)
    })
    this.state.stopIds.clear()

    return isStopped
  }

  stop = () => {
    const isStopped = this.kill()

    // do not run [onEnd] if the process wasn't started
    if (isStopped) {
      this.params.onEnd?.()
    }
  }

  setInitTime = (time?: number) => {
    this.state.initTimestamp = time ?? Date.now()
  }
}
