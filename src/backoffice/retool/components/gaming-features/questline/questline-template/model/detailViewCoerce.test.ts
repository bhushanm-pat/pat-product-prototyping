import { describe, expect, it } from 'vitest'

import { coerceDetailView, coerceFigmaImages } from './detailViewCoerce'

describe('detailViewCoerce', () => {
  it('drops figmaImages for non-FIGMA detail views', () => {
    const detailView = coerceDetailView({
      type: 'FULL_LIST',
      theme: 'dark',
      listHeaderImageUrl: '/header.webp',
      figmaImages: { backgroundImage: '/background.webp' },
    })

    expect(detailView).toMatchObject({
      type: 'FULL_LIST',
      theme: 'dark',
      listHeaderImageUrl: '/header.webp',
      figmaImages: null,
    })
  })

  it('coerces FIGMA detail-view images and drops malformed quest-image fields', () => {
    const detailView = coerceDetailView({
      type: 'FIGMA_SIMPLE_LIST',
      figmaImages: {
        backgroundImage: '/background.webp',
        headerImages: { active: '/active.webp', success: 42 },
        rewardsImages: { claimed: '/claimed.webp' },
        questImages: [
          {
            questKey: 'quest-1',
            locked: '/locked.webp',
            active: null,
            unclaimed: '/unclaimed.webp',
            completed: '/completed.webp',
          },
        ],
      },
    })

    expect(detailView.figmaImages).toEqual({
      backgroundImage: '/background.webp',
      headerImages: { active: '/active.webp', success: null, fail: null },
      rewardsImages: { active: null, fail: null, claimed: '/claimed.webp', unclaimed: null },
      questImages: [
        {
          questKey: 'quest-1',
          locked: '/locked.webp',
          active: null,
          unclaimed: '/unclaimed.webp',
          completed: '/completed.webp',
        },
      ],
    })
  })

  it('returns empty nullable image slots for malformed figma image input', () => {
    expect(coerceFigmaImages(null)).toEqual({
      backgroundImage: null,
      headerImages: { active: null, success: null, fail: null },
      rewardsImages: { active: null, fail: null, claimed: null, unclaimed: null },
      questImages: [],
    })
  })
})
