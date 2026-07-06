import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useBrandStore } from '@/app/brands/brandStore'
import { drawCardsFromAlbum, pickWeightedIndex } from '@/app/stores/albums/albumDrawLogic'
import { getEffectiveStarValue } from '@/app/stores/albums/starConstants'
import type { Album } from '@/app/stores/albums/albumTypes'
import { useCardPackStore, PACK_DEFINITIONS } from '@/app/stores/cards/useCardPackStore'
import {
  albumSetIdFromSetCode,
  getPromoEffectsNow,
  usePromoScheduleActions,
  usePromoScheduleStore,
} from '@/app/stores/features/prototypes/usePromoScheduleStore'
import { getEffectiveTrailTarget, useTrailMeterStore } from '@/app/stores/features/prototypes/useTrailMeterStore'
import {
  getLivePromos,
  getPromoEffectCopy,
  getPromoStatus,
  getUpcomingPromos,
  resolvePromoEffects,
  selectBannerPromo,
  validateAlbumPromo,
  type AlbumPromoConfig,
} from '@/shared/gamification/albumPromos'

const ALBUM = 'frontier-trail-s4'

function promo(overrides: Partial<AlbumPromoConfig>): AlbumPromoConfig {
  return {
    code: 'p1',
    type: 'pack-boom',
    name: 'Pack Boom',
    albumCode: ALBUM,
    param: 1,
    startsAt: '2026-06-08T00:00:00Z',
    endsAt: '2026-06-14T00:00:00Z',
    draft: false,
    owner: 'liveops',
    modified_at: '2026-06-01T00:00:00Z',
    ...overrides,
  }
}

const INSIDE = Date.parse('2026-06-10T12:00:00Z')
const BEFORE = Date.parse('2026-06-01T12:00:00Z')
const AFTER = Date.parse('2026-06-20T12:00:00Z')

describe('albumPromos resolvers', () => {
  it('derives status from window and draft gate', () => {
    const p = promo({})
    expect(getPromoStatus(p, BEFORE)).toBe('scheduled')
    expect(getPromoStatus(p, INSIDE)).toBe('live')
    expect(getPromoStatus(p, AFTER)).toBe('ended')
    expect(getPromoStatus(promo({ draft: true }), INSIDE)).toBe('draft')
  })

  it('filters live and upcoming promos per album', () => {
    const promos = [
      promo({ code: 'live-1' }),
      promo({ code: 'other-album', albumCode: 'cute-animals-s3' }),
      promo({ code: 'future', startsAt: '2026-06-15T00:00:00Z', endsAt: '2026-06-16T00:00:00Z' }),
      promo({ code: 'gated', draft: true }),
    ]
    expect(getLivePromos(promos, ALBUM, INSIDE).map((p) => p.code)).toEqual(['live-1'])
    expect(getUpcomingPromos(promos, ALBUM, INSIDE).map((p) => p.code)).toEqual(['future'])
  })

  it('selects the banner by type priority with soonest-end tie-break', () => {
    const meter = promo({ code: 'meter', type: 'bonus-meter', param: 2 })
    const stars = promo({ code: 'stars', type: 'double-stars', param: 2 })
    const boomLate = promo({ code: 'boom-late', endsAt: '2026-06-14T00:00:00Z' })
    const boomSoon = promo({ code: 'boom-soon', endsAt: '2026-06-11T00:00:00Z' })
    expect(selectBannerPromo([meter, stars, boomLate, boomSoon])?.code).toBe('boom-soon')
    expect(selectBannerPromo([meter, stars])?.code).toBe('stars')
    expect(selectBannerPromo([])).toBeNull()
  })

  it('stacks across types and takes the max within a type', () => {
    const effects = resolvePromoEffects([
      promo({ code: 'b1', param: 1 }),
      promo({ code: 'b2', param: 2 }),
      promo({ code: 's', type: 'double-stars', param: 2 }),
      promo({ code: 'm', type: 'bonus-meter', param: 2 }),
      promo({ code: 'sp', type: 'spotlight-set', setCode: 'gold-rush', param: 3 }),
    ])
    expect(effects).toEqual({
      packBonusCards: 2,
      meterTargetReduction: 2,
      starMultiplier: 2,
      spotlight: { setCode: 'gold-rush', factor: 3 },
    })
  })

  it('generates effect copy from config', () => {
    expect(getPromoEffectCopy(promo({ param: 1 }))).toBe('Packs opened during the event deal +1 card')
    expect(getPromoEffectCopy(promo({ type: 'bonus-meter', param: 2 }))).toBe(
      'Trail packs every 10 spins (down from 12)',
    )
    expect(getPromoEffectCopy(promo({ type: 'double-stars', param: 2 }))).toBe('Duplicates recycle for 2x stars')
    expect(getPromoEffectCopy(promo({ type: 'spotlight-set', setCode: 'gold-rush', param: 2 }), 'Gold Rush')).toBe(
      'New cards from Gold Rush are 2x as likely',
    )
  })

  it('validates window, bounds, set membership, and season containment', () => {
    const album = { startDate: '2026-06-01', endDate: '2026-07-31', setCodes: ['gold-rush'] }
    expect(validateAlbumPromo(promo({}), album)).toEqual({})
    expect(validateAlbumPromo(promo({ endsAt: '2026-06-07T00:00:00Z' }), album).window).toContain('after start')
    expect(validateAlbumPromo(promo({ endsAt: '2026-08-15T00:00:00Z' }), album).window).toContain('within')
    expect(validateAlbumPromo(promo({ param: 9 }), album).param).toContain('between')
    expect(validateAlbumPromo(promo({ type: 'spotlight-set', param: 2 }), album).setCode).toContain('requires')
    expect(
      validateAlbumPromo(promo({ type: 'spotlight-set', param: 2, setCode: 'saloon-nights' }), album).setCode,
    ).toContain('belong')
    expect(validateAlbumPromo(promo({ albumCode: '' }), null).albumCode).toContain('required')
  })
})

describe('promo schedule store + engine reads', () => {
  beforeEach(() => {
    usePromoScheduleStore.getState().reset()
    useTrailMeterStore.getState().reset()
  })
  afterEach(() => {
    usePromoScheduleStore.getState().reset()
    useTrailMeterStore.getState().reset()
    useCardPackStore.getState().reset()
    useBrandStore.getState().setBrand('playfame')
    vi.restoreAllMocks()
  })

  it('resolves effects only inside the window and only for the targeted album', () => {
    usePromoScheduleStore.getState().setPromos([promo({})])
    expect(getPromoEffectsNow(`album-${ALBUM}`, INSIDE).packBonusCards).toBe(1)
    expect(getPromoEffectsNow(`album-${ALBUM}`, AFTER).packBonusCards).toBe(0)
    expect(getPromoEffectsNow('album-cute-animals-s3', INSIDE).packBonusCards).toBe(0)
    expect(getPromoEffectsNow(undefined, INSIDE).packBonusCards).toBe(0)
  })

  it('maps the spotlight config set code to the album-model set id (real collection data)', () => {
    // 'gold-rush' is the second set of frontier-trail-s4 → generated id `album-…-set-1`
    expect(albumSetIdFromSetCode(`album-${ALBUM}`, ALBUM, 'gold-rush')).toBe(`album-${ALBUM}-set-1`)

    usePromoScheduleStore
      .getState()
      .setPromos([promo({ type: 'spotlight-set', setCode: 'gold-rush', param: 2, code: 'sp' })])
    const effects = getPromoEffectsNow(`album-${ALBUM}`, INSIDE)
    // Engine consumers compare against AlbumCard.setId — must be the model id
    expect(effects.spotlight).toEqual({ setCode: `album-${ALBUM}-set-1`, factor: 2 })

    // Unknown set code fails closed: no spotlight rather than a dead filter
    usePromoScheduleStore
      .getState()
      .setPromos([promo({ type: 'spotlight-set', setCode: 'not-a-set', param: 2, code: 'sp2' })])
    expect(getPromoEffectsNow(`album-${ALBUM}`, INSIDE).spotlight).toBeNull()
  })

  it('lowers the effective trail target during a live bonus-meter window', () => {
    usePromoScheduleStore.getState().setPromos([promo({ type: 'bonus-meter', param: 2 })])
    expect(getEffectiveTrailTarget(`album-${ALBUM}`, INSIDE)).toBe(10)
    expect(getEffectiveTrailTarget(`album-${ALBUM}`, AFTER)).toBe(12)
  })

  it('doubles star credit during a live double-stars window', () => {
    usePromoScheduleStore.getState().setPromos([promo({ type: 'double-stars', param: 2 })])
    expect(getEffectiveStarValue(3, `album-${ALBUM}`, INSIDE)).toBe(16)
    expect(getEffectiveStarValue(3, `album-${ALBUM}`, AFTER)).toBe(8)
  })

  it('bakes a live pack boom into the active pack at open time', () => {
    useBrandStore.getState().setBrand('megabonanza')
    const nowIso = (deltaMs: number) => new Date(Date.now() + deltaMs).toISOString()
    usePromoScheduleStore.getState().setPromos([promo({ startsAt: nowIso(-3_600_000), endsAt: nowIso(3_600_000) })])

    const packs = useCardPackStore.getState()
    packs.reset()
    useCardPackStore.setState({ queue: [], activePack: null, phase: 'closed', showToast: false })
    packs.addPack('basic')
    packs.openNextPack()
    useCardPackStore.getState().startOpening()

    const active = useCardPackStore.getState().activePack
    expect(active?.bonusCards).toBe(1)
    expect(active?.cardCount).toBe(PACK_DEFINITIONS.basic.cardCount + 1)
  })
})

describe('spotlight draw bias', () => {
  it('pickWeightedIndex respects weights', () => {
    expect(pickWeightedIndex([1, 1, 8], 0.05)).toBe(0)
    expect(pickWeightedIndex([1, 1, 8], 0.15)).toBe(1)
    expect(pickWeightedIndex([1, 1, 8], 0.5)).toBe(2)
    expect(pickWeightedIndex([1, 1, 8], 0.999)).toBe(2)
  })

  it('strongly favors unowned spotlight-set cards in the rarity pool', () => {
    const album = {
      id: 'album-test',
      sets: [
        {
          id: 'set-a',
          cards: [{ id: 'a-1', setId: 'set-a', name: 'Owned', rarity: 1, frontImage: '' }],
        },
        {
          id: 'set-b',
          cards: [{ id: 'b-1', setId: 'set-b', name: 'Wanted', rarity: 1, frontImage: '' }],
        },
      ],
    } as unknown as Album
    const owned = new Map([['a-1', { cardId: 'a-1', count: 2, isNew: false }]])
    const drawn = drawCardsFromAlbum(
      album,
      1,
      owned,
      {
        probabilities: { star1: 1, star2: 0, star3: 0, star4: 0, star5: 0 },
        spotlightSetCode: 'set-b',
        spotlightFactor: 1000,
      },
      () => 0.5,
    )

    expect(drawn.map((c) => c.id)).toEqual(['b-1'])
  })
})

describe('announce-once tracking', () => {
  beforeEach(() => {
    usePromoScheduleStore.getState().reset()
  })
  afterEach(() => {
    usePromoScheduleStore.getState().reset()
  })

  it('markAnnounced accumulates and dedupes codes', () => {
    usePromoScheduleStore.getState().markAnnounced(['boom-jun-w2', 'stars-jun-w2'])
    usePromoScheduleStore.getState().markAnnounced(['stars-jun-w2', 'spotlight-goldrush-jun'])

    expect(usePromoScheduleStore.getState().announcedCodes).toEqual([
      'boom-jun-w2',
      'stars-jun-w2',
      'spotlight-goldrush-jun',
    ])
  })

  it('exposes stable render actions for promo schedule writes', () => {
    const { result, rerender } = renderHook(() => usePromoScheduleActions())
    const initialActions = result.current

    act(() => {
      result.current.markAnnounced(['boom-jun-w2', 'boom-jun-w2'])
      result.current.setPromos([promo({ code: 'hook-promo' })])
    })

    rerender()

    expect(result.current).toBe(initialActions)
    expect(result.current.markAnnounced).toBe(initialActions.markAnnounced)
    expect(result.current.setPromos).toBe(initialActions.setPromos)
    expect(usePromoScheduleStore.getState().announcedCodes).toEqual(['boom-jun-w2'])
    expect(usePromoScheduleStore.getState().promos.map((activePromo) => activePromo.code)).toEqual(['hook-promo'])
  })

  it('reset clears announced codes back to the seeded state', () => {
    usePromoScheduleStore.getState().markAnnounced(['boom-jun-w2'])
    usePromoScheduleStore.getState().reset()

    expect(usePromoScheduleStore.getState().announcedCodes).toEqual([])
  })
})
