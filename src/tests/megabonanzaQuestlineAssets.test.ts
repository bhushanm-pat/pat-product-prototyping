import { describe, expect, it } from 'vitest'

import {
  resolveMegaBonanzaQuestlineHeaderImage,
  resolveMegaBonanzaQuestlineLockedBadge,
} from '@/app/utils/megabonanzaQuestlineAssets'

const PRODUCTION_BASE = 'https://storage.googleapis.com/www.megabonanza.com/megabonanza-images/quest-lines'
const LOCAL_BASE = '/assets/images/megabonanza/questlines'

const baseArgs = {
  headerImageUrl: '/assets/images/questlines/header.webp',
  completedHeaderUrl: '/assets/images/completed.webp',
  listHeaderImageUrlUserLost: '/assets/images/lost.webp',
} as const

describe('resolveMegaBonanzaQuestlineHeaderImage', () => {
  it('keeps preset images for non-MegaBonanza brands', () => {
    expect(resolveMegaBonanzaQuestlineHeaderImage({ ...baseArgs, brandId: 'playfame', kind: 'sequential' })).toBe(
      baseArgs.headerImageUrl,
    )
    expect(
      resolveMegaBonanzaQuestlineHeaderImage({
        ...baseArgs,
        brandId: 'jackpota',
        kind: 'sequential',
        overallStatus: 'completed',
      }),
    ).toBe(baseArgs.completedHeaderUrl)
    expect(
      resolveMegaBonanzaQuestlineHeaderImage({
        ...baseArgs,
        brandId: 'jackpota',
        kind: 'sequential',
        overallStatus: 'failed',
      }),
    ).toBe(baseArgs.listHeaderImageUrlUserLost)
  })

  it('uses the local wild-west header for the MegaBonanza sequential dialog', () => {
    expect(resolveMegaBonanzaQuestlineHeaderImage({ ...baseArgs, brandId: 'megabonanza', kind: 'sequential' })).toBe(
      `${LOCAL_BASE}/sequential-header.png`,
    )
  })

  it('uses local completed/failed variants for the MegaBonanza sequential dialog', () => {
    expect(
      resolveMegaBonanzaQuestlineHeaderImage({
        ...baseArgs,
        brandId: 'megabonanza',
        kind: 'sequential',
        overallStatus: 'completed',
      }),
    ).toBe(`${LOCAL_BASE}/sequential-header-completed.png`)
    expect(
      resolveMegaBonanzaQuestlineHeaderImage({
        ...baseArgs,
        brandId: 'megabonanza',
        kind: 'sequential',
        overallStatus: 'failed',
      }),
    ).toBe(`${LOCAL_BASE}/sequential-header-failed.png`)
  })

  it('keeps production state art for MegaBonanza list and simple dialogs', () => {
    expect(
      resolveMegaBonanzaQuestlineHeaderImage({
        ...baseArgs,
        brandId: 'megabonanza',
        kind: 'list',
        overallStatus: 'completed',
      }),
    ).toBe(`${PRODUCTION_BASE}/quest_claimed.svg`)
    expect(
      resolveMegaBonanzaQuestlineHeaderImage({
        ...baseArgs,
        brandId: 'megabonanza',
        kind: 'simple',
        overallStatus: 'failed',
      }),
    ).toBe(`${PRODUCTION_BASE}/sad_piggy.png`)
    expect(resolveMegaBonanzaQuestlineHeaderImage({ ...baseArgs, brandId: 'megabonanza', kind: 'list' })).toBe(
      `${PRODUCTION_BASE}/daily_quests.png`,
    )
    expect(resolveMegaBonanzaQuestlineHeaderImage({ ...baseArgs, brandId: 'megabonanza', kind: 'simple' })).toBe(
      `${PRODUCTION_BASE}/break_the_piggy.png`,
    )
  })
})

describe('resolveMegaBonanzaQuestlineLockedBadge', () => {
  it('returns the badge art for MegaBonanza only', () => {
    expect(resolveMegaBonanzaQuestlineLockedBadge('megabonanza')).toBe(`${LOCAL_BASE}/quest-locked-badge.png`)
    expect(resolveMegaBonanzaQuestlineLockedBadge('playfame')).toBeNull()
    expect(resolveMegaBonanzaQuestlineLockedBadge('jackpota')).toBeNull()
  })
})
