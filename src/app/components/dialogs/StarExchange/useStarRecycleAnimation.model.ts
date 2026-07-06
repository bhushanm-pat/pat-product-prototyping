interface RecycleLayoutRect {
  left: number
  top: number
  width: number
  height: number
}

const STAR_PARTICLE_COUNT = 8
const COUNTER_DURATION_MS = 900

type RngFunction = () => number

export interface FlyingStar {
  id: number
  startX: number
  startY: number
  endX: number
  endY: number
  delay: number
  size: number
}

export interface RecycleFlightPath {
  startX: number
  startY: number
  endX: number
  endY: number
}

interface RecycleFlightPathRects {
  dialogRect: RecycleLayoutRect
  sourceRect: RecycleLayoutRect
  targetRect: RecycleLayoutRect
}

interface RecycleCounterValuesArgs {
  elapsedMs: number
  startBalance: number
  starsEarned: number
}

interface RecycleCounterValues {
  headerValue: number
  isComplete: boolean
  recycleValue: number
}

interface RecycleDisplayValuesArgs {
  animHeaderValue: number | null
  animRecycleValue: number | null
  balance: number
  hasRecycled: boolean
  isRecycling: boolean
  snapshotCards: number
  snapshotSets: number
  summaryCards: number
  summarySets: number
  summaryStars: number
}

interface RecycleDisplayValues {
  displayBalance: number
  displayCards: number
  displaySets: number
  displayStars: number
}

/** Resolves recycle particle start and end points from element rectangles. */
export function getRecycleFlightPathFromRects({
  dialogRect,
  sourceRect,
  targetRect,
}: RecycleFlightPathRects): RecycleFlightPath {
  return {
    endX: targetRect.left + targetRect.width / 2 - dialogRect.left,
    endY: targetRect.top + targetRect.height / 2 - dialogRect.top,
    startX: sourceRect.left + sourceRect.width / 2 - dialogRect.left,
    startY: sourceRect.top + sourceRect.height / 2 - dialogRect.top,
  }
}

/** Creates flying star particles for one recycle animation burst. */
export function createFlyingStars(
  path: RecycleFlightPath,
  nextIdRef: { current: number },
  rng: RngFunction = Math.random,
): FlyingStar[] {
  return Array.from({ length: STAR_PARTICLE_COUNT }, (_, i) => {
    const spreadX = (rng() - 0.5) * 60
    const spreadY = (rng() - 0.5) * 20
    return {
      id: nextIdRef.current++,
      startX: path.startX + spreadX,
      startY: path.startY + spreadY,
      endX: path.endX + (rng() - 0.5) * 10,
      endY: path.endY + (rng() - 0.5) * 10,
      delay: i * 0.06,
      size: 14 + rng() * 10,
    }
  })
}

/** Calculates the displayed recycle and balance counter values for a frame. */
export function getRecycleCounterValues({
  elapsedMs,
  startBalance,
  starsEarned,
}: RecycleCounterValuesArgs): RecycleCounterValues {
  const progress = Math.min(elapsedMs / COUNTER_DURATION_MS, 1)
  const eased = 1 - (1 - progress) * (1 - progress) * (1 - progress)

  return {
    headerValue: Math.round(startBalance + starsEarned * eased),
    isComplete: progress >= 1,
    recycleValue: Math.round(starsEarned * (1 - eased)),
  }
}

/** Resolves the values shown while recycle animation state overlays live store data. */
export function resolveRecycleDisplayValues({
  animHeaderValue,
  animRecycleValue,
  balance,
  hasRecycled,
  isRecycling,
  snapshotCards,
  snapshotSets,
  summaryCards,
  summarySets,
  summaryStars,
}: RecycleDisplayValuesArgs): RecycleDisplayValues {
  const shouldUseSnapshot = isRecycling || hasRecycled

  return {
    displayBalance: animHeaderValue !== null ? animHeaderValue : balance,
    displayCards: shouldUseSnapshot ? snapshotCards : summaryCards,
    displaySets: shouldUseSnapshot ? snapshotSets : summarySets,
    displayStars: animRecycleValue !== null ? animRecycleValue : hasRecycled ? 0 : summaryStars,
  }
}
