import { describe, expect, it } from 'vitest'
import { getNextSeasonConfig } from '@/app/data/prototypes/frontierTrail'

describe('getNextSeasonConfig', () => {
  it('resolves the drafted Season 5 for the live frontier album', () => {
    const next = getNextSeasonConfig('album-frontier-trail-s4')

    expect(next?.code).toBe('frontier-trail-s5')
    expect(next?.season).toBe(5)
    expect(next?.status).toBe('draft')
    expect(next?.targetBrands).toEqual(['megabonanza'])
    expect(next?.teaser).toBe('The trail pushes into gold-rush country.')
  })

  it('returns null when no next season is authored for the lineage', () => {
    expect(getNextSeasonConfig('album-frontier-trail-s5')).toBeNull()
  })

  it('never crosses lineages even when another collection has the next season number', () => {
    // summer-streak-s4 is season 4 (= cute-animals season 3 + 1) but a
    // different lineage — a stem-less lookup would wrongly match it.
    expect(getNextSeasonConfig('album-cute-animals-s3')).toBeNull()
  })

  it('returns null for albums without an authored collection config', () => {
    expect(getNextSeasonConfig('album-s1')).toBeNull()
  })
})
