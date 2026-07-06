import { describe, expect, it } from 'vitest'

import type { StreamingCreatorInfo } from '@/app/types/creator'
import { enhanceCreatorSwimlaneMockData, orderCreatorSwimlaneEntries } from './creatorSwimlaneData'

const ANCHOR = Date.UTC(2026, 5, 7, 12)

function createCreator(code: string, overrides: Partial<StreamingCreatorInfo> = {}): StreamingCreatorInfo {
  return {
    handle: `@${code}`,
    displayName: code,
    creatorCode: code,
    avatarImageUrl: `/${code}.webp`,
    live: false,
    ...overrides,
  }
}

describe('enhanceCreatorSwimlaneMockData', () => {
  it('assigns scheduled mock streams from a stable anchor', () => {
    const creators = [
      createCreator('live', { live: true }),
      createCreator('none'),
      createCreator('soon'),
      createCreator('one-hour'),
      createCreator('three-hours'),
      createCreator('six-hours'),
    ]

    const enhanced = enhanceCreatorSwimlaneMockData(creators, ANCHOR)

    expect(enhanced.map((creator) => creator.startAt ?? null)).toEqual([
      null,
      null,
      ANCHOR + 10 * 60 * 1000,
      ANCHOR + 60 * 60 * 1000,
      ANCHOR + 3 * 60 * 60 * 1000,
      ANCHOR + 6 * 60 * 60 * 1000,
    ])
  })
})

describe('orderCreatorSwimlaneEntries', () => {
  it('orders live creators first, then scheduled creators by start time, then unscheduled creators', () => {
    const ordered = orderCreatorSwimlaneEntries([
      createCreator('later', { startAt: ANCHOR + 3_000 }),
      createCreator('offline'),
      createCreator('live', { live: true }),
      createCreator('sooner', { startAt: ANCHOR + 1_000 }),
    ])

    expect(ordered.map((creator) => creator.creatorCode)).toEqual(['live', 'sooner', 'later', 'offline'])
  })
})
