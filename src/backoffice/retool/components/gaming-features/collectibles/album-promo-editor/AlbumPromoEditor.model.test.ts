import { describe, expect, it } from 'vitest'

import type { AlbumPromoConfig } from '@/shared/gamification/albumPromos'
import { buildAlbumPromoIssues, hasPromoEditorErrors, validatePromoEdit } from './AlbumPromoEditor.model'

const NOW_MS = Date.parse('2026-06-10T12:00:00Z')

function promo(overrides: Partial<AlbumPromoConfig> = {}): AlbumPromoConfig {
  return {
    code: 'boom-jun-w2',
    type: 'pack-boom',
    name: 'Pack Boom',
    albumCode: 'frontier-trail-s4',
    param: 1,
    startsAt: '2026-06-08T00:00:00Z',
    endsAt: '2026-06-14T23:59:00Z',
    draft: false,
    owner: 'liveops',
    modified_at: '2026-06-05T10:00:00Z',
    ...overrides,
  }
}

describe('AlbumPromoEditor model', () => {
  it('accepts a complete promo', () => {
    const errors = validatePromoEdit(promo(), null, NOW_MS)

    expect(hasPromoEditorErrors(errors)).toBe(false)
    expect(buildAlbumPromoIssues(errors)).toEqual([])
  })

  it('validates editor-only code and owner fields', () => {
    const errors = validatePromoEdit(promo({ code: '', owner: '' }), null, NOW_MS)

    expect(errors.code).toBe('Code is required.')
    expect(errors.owner).toBe('Owner is required.')
  })

  it('blocks extending a promo that is already live', () => {
    const loaded = promo()
    const errors = validatePromoEdit(promo({ endsAt: '2026-06-15T00:00:00Z' }), loaded, NOW_MS)

    expect(errors.endsAtExtended).toBe(
      'Live events cannot be extended — players already saw the countdown. End early or let it run out.',
    )
  })

  it('allows ending a live promo earlier', () => {
    const loaded = promo()
    const errors = validatePromoEdit(promo({ endsAt: '2026-06-12T00:00:00Z' }), loaded, NOW_MS)

    expect(hasPromoEditorErrors(errors)).toBe(false)
    expect(buildAlbumPromoIssues(errors)).toEqual([])
  })

  it('projects live-extension errors into the Ends field target', () => {
    const issues = buildAlbumPromoIssues({
      endsAtExtended:
        'Live events cannot be extended — players already saw the countdown. End early or let it run out.',
    })

    expect(issues).toContainEqual({
      id: 'endsAtExtended',
      message: 'Live events cannot be extended — players already saw the countdown. End early or let it run out.',
      targetTestId: 'album-promo-ends',
    })
  })
})
