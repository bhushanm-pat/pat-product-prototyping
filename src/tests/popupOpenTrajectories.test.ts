import { describe, expect, it } from 'vitest'
import {
  buildCloseKeyframes,
  buildOpenKeyframes,
  type AnimatedPopupOpenStyle,
} from '@/app/animations/popupOpen/buildKeyframes'
import { FLIGHT_START_SCALE, sampleArcFlight } from '@/app/animations/popupOpen/arcFlight'
import type { ResolvedPoint } from '@/app/animations/popupOpen/types'

const FROM: ResolvedPoint = { x: -140, y: 260 }
const CENTER: ResolvedPoint = { x: 0, y: 0 }

const ALL_STYLES: AnimatedPopupOpenStyle[] = [
  'fly-in',
  'bubble-pop',
  'slam-down',
  'slingshot',
  'card-deal',
  'charge-burst',
]

function expectMonotonicTimes(times: number[]) {
  expect(times[0]).toBe(0)
  expect(times[times.length - 1]).toBe(1)
  for (let i = 1; i < times.length; i++) {
    expect(times[i]!).toBeGreaterThanOrEqual(times[i - 1]!)
  }
}

describe('arc flight speed curve', () => {
  it('high force launches explosively: most of the path is covered by mid-flight', () => {
    // Regression: the speed curve used to be applied inverted (ease-in), so a
    // hard launch drifted slowly and slammed into the target at the very end.
    const flight = sampleArcFlight(FROM, CENTER, 1, { flightEnd: 1, endScale: 1, scaleGrowthPower: 2 })
    const total = Math.hypot(FROM.x, FROM.y)

    const midIndex = flight.times.findIndex((t) => t >= 0.5)
    const remaining = Math.hypot(flight.x[midIndex]!, flight.y[midIndex]!)
    expect(remaining).toBeLessThan(total * 0.2)
  })
})

describe('popup open keyframes', () => {
  it.each(ALL_STYLES)('%s open keyframes have aligned arrays and normalized monotonic times', (style) => {
    for (const force of [0, 0.5, 1]) {
      const kf = buildOpenKeyframes(style, FROM, CENTER, force)
      expectMonotonicTimes(kf.times)
      for (const values of Object.values(kf.values)) {
        expect(values).toHaveLength(kf.times.length)
        for (const value of values) expect(Number.isFinite(value)).toBe(true)
      }
    }
  })

  it.each(ALL_STYLES)('%s starts small on the icon and settles at rest, fully opaque throughout', (style) => {
    const kf = buildOpenKeyframes(style, FROM, CENTER, 0.5)
    const last = kf.times.length - 1

    // Starts exactly at the icon offset, at the small seed scale
    expect(kf.values.x?.[0]).toBeCloseTo(FROM.x, 5)
    expect(kf.values.y?.[0]).toBeCloseTo(FROM.y, 5)
    expect(kf.values.scale?.[0]).toBeCloseTo(FLIGHT_START_SCALE, 5)

    // No fade: visible from the first frame to the last
    expect(kf.values.opacity?.every((v) => v === 1)).toBe(true)

    // Ends at rest: centered, full scale, undeformed
    expect(kf.values.x?.[last]).toBeCloseTo(0, 5)
    expect(kf.values.y?.[last]).toBeCloseTo(0, 5)
    expect(kf.values.scale?.[last]).toBeCloseTo(1, 5)
    if (kf.values.scaleX) expect(kf.values.scaleX[last]).toBeCloseTo(1, 5)
    if (kf.values.scaleY) expect(kf.values.scaleY[last]).toBeCloseTo(1, 5)
    if (kf.values.skewX) expect(kf.values.skewX[last]).toBeCloseTo(0, 5)
  })

  it('bubble-pop lands with a jelly wobble: counter-phased scaleX/scaleY and a skew jiggle', () => {
    const kf = buildOpenKeyframes('bubble-pop', FROM, CENTER, 0.6)
    const scaleX = kf.values.scaleX ?? []
    const scaleY = kf.values.scaleY ?? []
    const skewX = kf.values.skewX ?? []

    const wideIndex = scaleX.findIndex((v) => v > 1.02)
    expect(scaleX.some((v) => v > 1.02)).toBe(true)
    // Counter-phased: when X stretches, Y compresses
    expect(scaleY[wideIndex]!).toBeLessThan(1)
    expect(scaleX.some((v) => v < 0.98)).toBe(true)
    expect(skewX.some((v) => Math.abs(v) > 1)).toBe(true)
  })

  it('slam-down hits the floor: downward overshoot, vertical squash, and a landing shake', () => {
    const kf = buildOpenKeyframes('slam-down', FROM, CENTER, 0.8)
    const flightEndIndex = kf.times.findIndex((t) => t > 0.5)
    const y = kf.values.y ?? []
    const x = kf.values.x ?? []
    const scaleY = kf.values.scaleY ?? []

    // Drops past center after the flight (positive y = below center)
    expect(y.slice(flightEndIndex).some((v) => v > 5)).toBe(true)
    // Squashes vertically on impact
    expect(Math.min(...scaleY)).toBeLessThan(0.9)
    // Shudders horizontally while settling
    expect(x.slice(flightEndIndex).some((v) => v < -1)).toBe(true)
    expect(x.slice(flightEndIndex).some((v) => v > 1)).toBe(true)
  })

  it('higher intensity slams harder', () => {
    const soft = buildOpenKeyframes('slam-down', FROM, CENTER, 0.05)
    const hard = buildOpenKeyframes('slam-down', FROM, CENTER, 1)
    const minScaleY = (kf: typeof soft) => Math.min(...(kf.values.scaleY ?? [1]))
    expect(minScaleY(hard)).toBeLessThan(minScaleY(soft))
  })

  it.each(ALL_STYLES)('%s reaches its rest pose only on the final keyframe (no stop-then-push)', (style) => {
    // Regression: fly-in and slam-down used to end their flight exactly at the
    // rest pose (x=0, y=0, scale=1, undeformed) mid-timeline, then appended
    // keyframes moved the popup again — visible as the popup parking at its
    // goal and being shoved past it (fly-in) or down into the squash (slam-down).
    for (const force of [0.02, 0.5, 1]) {
      const kf = buildOpenKeyframes(style, FROM, CENTER, force)
      const x = kf.values.x ?? []
      const y = kf.values.y ?? []
      const scale = kf.values.scale ?? []
      const scaleX = kf.values.scaleX
      const scaleY = kf.values.scaleY
      const skewX = kf.values.skewX
      for (let i = 1; i < kf.times.length - 1; i++) {
        const atRestPose =
          Math.abs(x[i]!) < 0.001 &&
          Math.abs(y[i]!) < 0.001 &&
          Math.abs(scale[i]! - 1) < 0.001 &&
          (!scaleX || Math.abs(scaleX[i]! - 1) < 0.001) &&
          (!scaleY || Math.abs(scaleY[i]! - 1) < 0.001) &&
          (!skewX || Math.abs(skewX[i]!) < 0.001)
        expect(atRestPose, `interior keyframe ${String(i)} (t=${String(kf.times[i])}) sits at the rest pose`).toBe(
          false,
        )
      }
    }
  })

  it('bubble-pop scale grows in one continuous motion into its peak (no stall-then-pump)', () => {
    // Regression: the flight used to decelerate to a stop at scale 0.92, then
    // a wobble keyframe re-inflated it to the peak — a visible stutter. Growth
    // must only ever decelerate on the way up: once the scale rate drops, it
    // never rises again before the peak.
    const kf = buildOpenKeyframes('bubble-pop', FROM, CENTER, 0.6)
    const scale = kf.values.scale ?? []
    const times = kf.times
    const peakIndex = scale.indexOf(Math.max(...scale))

    let previousRate = Number.POSITIVE_INFINITY
    for (let i = 1; i <= peakIndex; i++) {
      const rate = (scale[i]! - scale[i - 1]!) / (times[i]! - times[i - 1]!)
      expect(rate, `scale growth re-accelerates at keyframe ${String(i)} (t=${String(times[i])})`).toBeLessThanOrEqual(
        previousRate + 0.05,
      )
      previousRate = rate
    }
  })

  it('slam-down flies straight into the floor hit, squash peaking on arrival', () => {
    const force = 0.8
    const kf = buildOpenKeyframes('slam-down', FROM, CENTER, force)
    const y = kf.values.y ?? []
    const scaleY = kf.values.scaleY ?? []

    // The flattest squash sits on the flight's arrival keyframe, exactly at
    // the impact depth below center — the popup slams into the floor in one
    // continuous motion instead of parking at rest and dropping afterwards.
    const impactIndex = scaleY.indexOf(Math.min(...scaleY))
    const dropPx = 10 + force * 22
    expect(y[impactIndex]!).toBeCloseTo(dropPx, 5)
    expect(kf.times[impactIndex]!).toBeCloseTo(0.56, 5)
  })

  it('fly-in overshoots past the goal in one continuous motion, peaking position and scale together', () => {
    const kf = buildOpenKeyframes('fly-in', FROM, CENTER, 0.6)
    const x = kf.values.x ?? []
    const y = kf.values.y ?? []
    const scale = kf.values.scale ?? []

    // Projection of each offset onto the icon->center travel direction:
    // positive = past the goal.
    const dx = CENTER.x - FROM.x
    const dy = CENTER.y - FROM.y
    const distance = Math.hypot(dx, dy)
    const past = x.map((vx, i) => (vx * dx + y[i]! * dy) / distance)

    // The apex sits past the goal by the designed overshoot ratio
    // (0.005 + force * 0.05 of the icon-to-center distance).
    const apexIndex = past.indexOf(Math.max(...past))
    expect(past[apexIndex]!).toBeCloseTo((0.005 + 0.6 * 0.05) * distance, 5)

    // Scale peaks on the same keyframe as the positional apex and grows
    // monotonically until then — movement and scale stay in lockstep.
    expect(scale.indexOf(Math.max(...scale))).toBe(apexIndex)
    for (let i = 1; i <= apexIndex; i++) {
      expect(scale[i]!).toBeGreaterThanOrEqual(scale[i - 1]!)
    }

    // After the apex the popup only ever moves toward rest.
    for (let i = apexIndex + 1; i < kf.times.length; i++) {
      const r = Math.hypot(x[i]!, y[i]!)
      const prev = Math.hypot(x[i - 1]!, y[i - 1]!)
      expect(r).toBeLessThanOrEqual(prev + 0.001)
    }
  })

  it('grows in place without fading when the icon is at the center', () => {
    const kf = buildOpenKeyframes('fly-in', { x: 4, y: -6 }, CENTER, 0.5)
    expect(kf.values.x?.every((v) => Math.abs(v) < 1)).toBe(true)
    expect(kf.values.y?.every((v) => Math.abs(v) < 1)).toBe(true)
    expect(kf.values.opacity?.every((v) => v === 1)).toBe(true)
    expect(kf.values.scale?.[0]).toBeCloseTo(FLIGHT_START_SCALE, 5)
    expect(kf.values.scale?.[kf.times.length - 1]).toBe(1)
  })

  it('charge-burst grows in place without fading for a short hop', () => {
    const kf = buildOpenKeyframes('charge-burst', { x: 1, y: 0 }, CENTER, 0.5)
    expect(kf.values.x?.every((v) => Math.abs(v) < 1)).toBe(true)
    expect(kf.values.y?.every((v) => Math.abs(v) < 1)).toBe(true)
    expect(kf.values.opacity?.every((v) => v === 1)).toBe(true)
    expect(kf.values.scale?.[0]).toBeCloseTo(FLIGHT_START_SCALE, 5)
    expect(kf.values.scale?.[kf.times.length - 1]).toBe(1)
  })

  it.each(ALL_STYLES)('%s close starts at rest, flies back into the icon, and vanishes', (style) => {
    const kf = buildCloseKeyframes(style, FROM, CENTER, 0.5)
    const last = kf.times.length - 1
    expectMonotonicTimes(kf.times)

    expect(kf.values.x?.[0]).toBeCloseTo(0, 5)
    expect(kf.values.y?.[0]).toBeCloseTo(0, 5)
    expect(kf.values.scale?.[0]).toBeCloseTo(1, 5)

    expect(kf.values.x?.[last]).toBeCloseTo(FROM.x, 0)
    expect(kf.values.y?.[last]).toBeCloseTo(FROM.y, 0)
    expect(kf.values.scale?.[last]).toBeCloseTo(0, 5)
    expect(kf.values.opacity?.[last]).toBe(0)
  })

  it('slingshot winds up: the icon draws the popup back beyond its launch point first', () => {
    const kf = buildOpenKeyframes('slingshot', FROM, CENTER, 0.5)
    const x = kf.values.x ?? []
    const y = kf.values.y ?? []
    const launchDistance = Math.hypot(FROM.x, FROM.y)

    const earlyMax = kf.times.reduce((max, t, i) => (t < 0.2 ? Math.max(max, Math.hypot(x[i]!, y[i]!)) : max), 0)
    expect(earlyMax).toBeGreaterThan(launchDistance + 5)
  })

  it('slingshot whips: rotation leans both ways during the flight and rests at zero', () => {
    const force = 0.5
    const kf = buildOpenKeyframes('slingshot', FROM, CENTER, force)
    const rotate = kf.values.rotate ?? []

    // Peak lean from the design constants: (dx / distance) * (4 + force * 10),
    // signed by the horizontal travel direction (FROM is left of center).
    const distance = Math.hypot(FROM.x, FROM.y)
    const lean = (-FROM.x / distance) * (4 + force * 10)

    // Leans into the travel beyond half the design lean mid-flight...
    expect(rotate.some((v) => v > lean * 0.5)).toBe(true)
    // ...counter-tilts to exactly half the lean at full wind-up...
    expect(Math.min(...rotate)).toBeCloseTo(-lean * 0.5, 5)
    // ...and rests level.
    expect(rotate[rotate.length - 1]).toBe(0)
  })

  it('slingshot stretches along the launch line mid-flight and lands undeformed', () => {
    const kf = buildOpenKeyframes('slingshot', FROM, CENTER, 0.5)
    const scaleX = kf.values.scaleX ?? []
    const scaleY = kf.values.scaleY ?? []
    const last = scaleX.length - 1

    // Travel is mostly vertical (FROM.y dominates): the stretch elongates Y
    // mid-flight and the wind-up squash compresses it below rest.
    expect(scaleY.some((v) => v > 1.05)).toBe(true)
    expect(scaleY.some((v) => v < 0.99)).toBe(true)
    // Anisotropic mid-flight: the two axes visibly diverge.
    expect(scaleX.some((sx, i) => Math.abs(scaleY[i]! - sx) > 0.04)).toBe(true)
    expect(scaleX[last]).toBe(1)
    expect(scaleY[last]).toBe(1)
  })

  it('card-deal spins out of the icon and squares up exactly at touch-down', () => {
    const force = 0.5
    const kf = buildOpenKeyframes('card-deal', FROM, CENTER, force)
    const rotate = kf.values.rotate ?? []
    const pTouch = 0.62 - force * 0.1

    // The deal starts fully wound by the design spin (travel goes right, so
    // the wind is negative) and unwinds monotonically to zero by touch-down.
    const spin = 180 + force * 360
    expect(rotate[0]).toBeCloseTo(-spin, 5)
    for (let i = 1; i < rotate.length; i++) {
      expect(Math.abs(rotate[i]!)).toBeLessThanOrEqual(Math.abs(rotate[i - 1]!) + 0.001)
    }
    // Grounded keyframes are square: no rotation from touch-down onward.
    kf.times.forEach((t, i) => {
      if (t >= pTouch) expect(rotate[i]).toBe(0)
    })
  })

  it('card-deal flutters in the air and lands undeformed after the felt press', () => {
    const kf = buildOpenKeyframes('card-deal', FROM, CENTER, 0.5)
    const scaleX = kf.values.scaleX ?? []
    const scaleY = kf.values.scaleY ?? []
    const last = scaleX.length - 1

    // Airborne flutter: the silhouette visibly diverges from square.
    expect(scaleX.some((sx, i) => Math.abs(scaleY[i]! - sx) > 0.01)).toBe(true)
    // Felt press: vertical compression after touch-down.
    expect(scaleY.some((sy, i) => kf.times[i]! >= 0.57 && sy < 0.99)).toBe(true)
    // Squared and flat at rest.
    expect(scaleX[last]).toBe(1)
    expect(scaleY[last]).toBe(1)
  })

  it('card-deal skids in on friction: never crosses the goal, never retreats', () => {
    for (const force of [0.02, 0.5, 1]) {
      const kf = buildOpenKeyframes('card-deal', FROM, CENTER, force)
      const x = kf.values.x ?? []
      const y = kf.values.y ?? []

      // Unlike the spring styles there is no overshoot: the projection onto
      // the travel direction never passes the rest center.
      const dx = CENTER.x - FROM.x
      const dy = CENTER.y - FROM.y
      const distance = Math.hypot(dx, dy)
      const past = x.map((vx, i) => (vx * dx + y[i]! * dy) / distance)
      expect(past.every((v) => v < 0.001)).toBe(true)

      // After touch-down the card only ever slides closer to rest.
      const pTouch = 0.62 - force * 0.1
      let previous = Number.POSITIVE_INFINITY
      kf.times.forEach((t, i) => {
        if (t < pTouch) return
        const r = Math.hypot(x[i]!, y[i]!)
        expect(r).toBeLessThanOrEqual(previous + 0.001)
        previous = r
      })
    }
  })

  it('charge-burst vibrates on the icon, pulsing up and compressing before release', () => {
    const force = 0.5
    const kf = buildOpenKeyframes('charge-burst', FROM, CENTER, force)
    const x = kf.values.x ?? []
    const y = kf.values.y ?? []
    const scale = kf.values.scale ?? []
    const chargeEnd = 0.24 - force * 0.06

    const chargeIndexes = kf.times.map((t, i) => ({ t, i })).filter(({ t }) => t < chargeEnd)

    // The whole charge happens ON the icon: every charge keyframe stays close.
    for (const { i } of chargeIndexes) {
      expect(Math.hypot(x[i]! - FROM.x, y[i]! - FROM.y)).toBeLessThan(20)
    }
    // Vibration: the widest jolt reaches exactly the designed jitter
    // amplitude (2.5 + force * 3 px perpendicular to the travel line).
    const maxJitter = chargeIndexes.reduce((max, { i }) => Math.max(max, Math.hypot(x[i]! - FROM.x, y[i]! - FROM.y)), 0)
    expect(maxJitter).toBeCloseTo(2.5 + force * 3, 5)
    // Energy build: the seed pulses past its resting seed scale, then
    // compresses below it right before the burst.
    expect(chargeIndexes.some(({ i }) => scale[i]! > 0.15)).toBe(true)
    expect(chargeIndexes.some(({ i }) => scale[i]! < 0.11)).toBe(true)
  })

  it('charge-burst lands with an elastic ricochet crossing the rest center repeatedly', () => {
    const kf = buildOpenKeyframes('charge-burst', FROM, CENTER, 0.5)
    const x = kf.values.x ?? []
    const y = kf.values.y ?? []

    const dx = CENTER.x - FROM.x
    const dy = CENTER.y - FROM.y
    const distance = Math.hypot(dx, dy)
    const past = x.map((vx, i) => (vx * dx + y[i]! * dy) / distance)

    // After the apex (max past-goal projection), the oscillation flips sides
    // of the goal on every swing — apex, -45%, +18%, -6% — exactly three
    // crossings, the elastic signature no other style has.
    const apexIndex = past.indexOf(Math.max(...past))
    const swings = past.slice(apexIndex).filter((v) => Math.abs(v) > 0.01)
    let crossings = 0
    for (let i = 1; i < swings.length; i++) {
      if (Math.sign(swings[i]!) !== Math.sign(swings[i - 1]!)) crossings++
    }
    expect(crossings).toBe(3)
  })

  it('charge-burst close sucks the popup in: elongated toward the icon while shrinking', () => {
    const kf = buildCloseKeyframes('charge-burst', FROM, CENTER, 0.5)
    const scale = kf.values.scale ?? []
    const scaleY = kf.values.scaleY ?? []

    // Mid-suck: well below full size yet stretched along the (mostly
    // vertical) travel line toward the icon.
    expect(scale.some((s, i) => s < 0.8 && scaleY[i]! > 1.05)).toBe(true)
  })

  it('card-deal close spins back up into the icon', () => {
    const kf = buildCloseKeyframes('card-deal', FROM, CENTER, 0.5)
    const rotate = kf.values.rotate ?? []
    const y = kf.values.y ?? []

    // Pick-up: lifted off the felt before the sweep.
    expect(kf.times.some((t, i) => t < 0.2 && y[i]! < -5)).toBe(true)
    // Spin-back accumulates well past the pick-up tilt on the way home.
    expect(rotate.some((v) => Math.abs(v) > 90)).toBe(true)
  })

  it('slingshot close anticipates away from the icon before whipping back into it', () => {
    const kf = buildCloseKeyframes('slingshot', FROM, CENTER, 0.5)
    const x = kf.values.x ?? []
    const y = kf.values.y ?? []
    const distance = Math.hypot(FROM.x, FROM.y)

    // Projection onto the center -> icon direction: negative = away from icon.
    const toIcon = x.map((vx, i) => (vx * FROM.x + y[i]! * FROM.y) / distance)
    const earlyMin = kf.times.reduce((min, t, i) => (t < 0.2 ? Math.min(min, toIcon[i]!) : min), 0)
    expect(earlyMin).toBeLessThan(-1)

    // The whip lands exactly on the icon.
    expect(toIcon[toIcon.length - 1]).toBeCloseTo(distance, 0)
  })
})
