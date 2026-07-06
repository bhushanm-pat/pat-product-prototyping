import { describe, expect, it } from 'vitest'

import { isStreamStartingSoon, isStreamUpcoming, type StreamingCreatorInfo } from './creator'

const NOW = Date.UTC(2026, 5, 7, 12)

function createCreator(overrides: Partial<StreamingCreatorInfo> = {}): StreamingCreatorInfo {
  return {
    handle: '@creator',
    displayName: 'Creator',
    creatorCode: 'creator-1',
    avatarImageUrl: '/creator.webp',
    live: false,
    ...overrides,
  }
}

describe('stream schedule helpers', () => {
  it('marks streams inside the next fifteen minutes as starting soon', () => {
    const creator = createCreator({ startAt: NOW + 10 * 60 * 1000 })

    expect(isStreamStartingSoon(creator, NOW)).toBe(true)
  })

  it('keeps farther scheduled streams as upcoming, not starting soon', () => {
    const creator = createCreator({ startAt: NOW + 20 * 60 * 1000 })
    const isStartingSoon = isStreamStartingSoon(creator, NOW)

    expect({
      isStartingSoon,
      isUpcoming: isStreamUpcoming(creator, false, isStartingSoon, NOW),
    }).toEqual({
      isStartingSoon: false,
      isUpcoming: true,
    })
  })

  it('does not mark live or elapsed streams as scheduled states', () => {
    const liveCreator = createCreator({ live: true, startAt: NOW + 10 * 60 * 1000 })
    const elapsedCreator = createCreator({ startAt: NOW - 1 })

    expect({
      liveStartingSoon: isStreamStartingSoon(liveCreator, NOW),
      liveUpcoming: isStreamUpcoming(liveCreator, true, false, NOW),
      elapsedStartingSoon: isStreamStartingSoon(elapsedCreator, NOW),
      elapsedUpcoming: isStreamUpcoming(elapsedCreator, false, false, NOW),
    }).toEqual({
      liveStartingSoon: false,
      liveUpcoming: false,
      elapsedStartingSoon: false,
      elapsedUpcoming: false,
    })
  })
})
