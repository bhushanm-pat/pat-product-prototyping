import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  generateMockMessage,
  generateRandomChatMessage,
  getLivestreamByHandle,
  getMockChatMessages,
  getMockPlayTogetherSession,
} from '@/app/data/mockLivestreamData'

const FIXTURE_NOW = Date.UTC(2030, 0, 1, 12)

describe('mock livestream data', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('uses deterministic timestamps for static fixture data', () => {
    expect(getMockChatMessages()[0]?.timestamp).toBe(FIXTURE_NOW - 300_000)
    expect(getMockPlayTogetherSession().startedAt).toBe(FIXTURE_NOW - 1_800_000)
    expect(getLivestreamByHandle('@staceyslots')?.startedAt).toBe(FIXTURE_NOW - 7_200_000)
  })

  it('uses one captured timestamp for generated chat messages', () => {
    const now = Date.UTC(2026, 5, 7, 14)
    vi.useFakeTimers()
    vi.setSystemTime(now)

    const direct = generateMockMessage('You', 'Hello')
    const random = generateRandomChatMessage()

    expect(direct.id).toContain(`msg-${String(now)}-`)
    expect(direct.timestamp).toBe(now)
    expect(random.id).toContain(`msg-${String(now)}-`)
    expect(random.timestamp).toBe(now)
  })

  it('uses injected rng for simulated chat message content and flags', () => {
    const now = Date.UTC(2026, 5, 7, 14)
    vi.useFakeTimers()
    vi.setSystemTime(now)

    const message = generateRandomChatMessage(() => 0)

    expect(message).toMatchObject({
      id: `msg-${String(now)}-0000000`,
      senderName: 'SlotsFan2024',
      text: 'Nice win! 🎉',
      timestamp: now,
      isVip: true,
      isSubscriber: true,
    })
  })
})
