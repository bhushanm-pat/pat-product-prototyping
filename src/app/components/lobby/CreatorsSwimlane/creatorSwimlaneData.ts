import type { StreamingCreatorInfo } from '@/app/types/creator'

const TEN_MINUTES_MS = 10 * 60 * 1000
const ONE_HOUR_MS = 60 * 60 * 1000
const THREE_HOURS_MS = 3 * 60 * 60 * 1000
const SIX_HOURS_MS = 6 * 60 * 60 * 1000

/**
 * Enhances static mock creators with scheduled stream times from one anchor.
 */
export function enhanceCreatorSwimlaneMockData(
  creators: readonly StreamingCreatorInfo[],
  anchorMs: number,
): StreamingCreatorInfo[] {
  // Mock fixture order reserves positions 2-5 for upcoming streams.
  return creators.map((creator, index) => {
    if (creator.live) return creator

    switch (index) {
      case 2:
        return { ...creator, startAt: anchorMs + TEN_MINUTES_MS }
      case 3:
        return { ...creator, startAt: anchorMs + ONE_HOUR_MS }
      case 4:
        return { ...creator, startAt: anchorMs + THREE_HOURS_MS }
      case 5:
        return { ...creator, startAt: anchorMs + SIX_HOURS_MS }
      default:
        return creator
    }
  })
}

/**
 * Orders creator cards by live status first, then soonest scheduled time.
 */
export function orderCreatorSwimlaneEntries(creators: readonly StreamingCreatorInfo[]): StreamingCreatorInfo[] {
  return [...creators].sort((a, b) => {
    if (a.live && !b.live) return -1
    if (!a.live && b.live) return 1

    const aTime = a.startAt ?? Infinity
    const bTime = b.startAt ?? Infinity
    return aTime - bTime
  })
}
