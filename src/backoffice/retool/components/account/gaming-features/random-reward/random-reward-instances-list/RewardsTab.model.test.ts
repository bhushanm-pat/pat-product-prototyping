import { describe, expect, it } from 'vitest'
import { buildRandomRewardCreatePayload, canCreateRandomRewardInstance } from './RewardsTab.model'

describe('RewardsTab model', () => {
  it('builds create payloads for selected templates with positive ids', () => {
    expect(
      buildRandomRewardCreatePayload({
        accountId: 101,
        selected: { id: '42', isAvailable: true },
        requestId: 'rr-request-1',
      }),
    ).toEqual({
      accountId: 101,
      rewardTemplateId: 42,
      requestId: 'rr-request-1',
    })
  })

  it('rejects missing or malformed selected template rows', () => {
    expect(
      buildRandomRewardCreatePayload({ accountId: 101, selected: undefined, requestId: 'rr-request-1' }),
    ).toBeNull()
    expect(
      buildRandomRewardCreatePayload({
        accountId: 101,
        selected: { id: 'bad', isAvailable: true },
        requestId: 'rr-request-1',
      }),
    ).toBeNull()
    expect(canCreateRandomRewardInstance('', { id: 42, isAvailable: true })).toBe(false)
    expect(canCreateRandomRewardInstance('daily', undefined)).toBe(false)
    expect(canCreateRandomRewardInstance('daily', { id: 42, isAvailable: false })).toBe(false)
    expect(canCreateRandomRewardInstance('daily', { id: 42, isAvailable: true })).toBe(true)
  })
})
