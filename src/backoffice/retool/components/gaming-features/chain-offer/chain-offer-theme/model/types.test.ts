import { describe, expect, it } from 'vitest'

import { coerceLoadedTheme } from './types'

describe('chain offer theme model', () => {
  it('coerces legacy flat offer image fields into nested groups', () => {
    const theme = coerceLoadedTheme({
      code: 'theme-code',
      headerActiveImageUrl: '/header-active.webp',
      name: 'Theme',
      offers: [
        {
          buttonDefaultIconUrl: '/button.webp',
          claimedImageUrl: '/claimed.webp',
          foregroundLockedImageUrl: '/foreground-locked.webp',
          gcIconUrl: '/gc.webp',
          lockedImageUrl: '/locked.webp',
          offerKey: 'legacy-offer',
          position: '3.8',
        },
      ],
    })

    expect(theme).toMatchObject({
      code: 'theme-code',
      headerActiveUrl: '/header-active.webp',
      name: 'Theme',
      offers: [
        {
          buttonIcons: { defaultIconUrl: '/button.webp' },
          code: 'legacy-offer',
          foregroundOverlays: { lockedUrl: '/foreground-locked.webp' },
          position: 3.8,
          rewardIcons: { gcIconUrl: '/gc.webp' },
          stateImages: { claimedUrl: '/claimed.webp', lockedUrl: '/locked.webp' },
        },
      ],
    })
  })

  it('returns null for an empty loaded row', () => {
    expect(coerceLoadedTheme({})).toBeNull()
  })
})
