import { describe, expect, it } from 'vitest'

import { getSearchRescueSet, isSearchRescueSupported } from '@/app/data/prototypes/searchRescue'

describe('searchRescue', () => {
  it('is disabled for PlayFame', () => {
    expect(isSearchRescueSupported('playfame')).toBe(false)
    expect(getSearchRescueSet('playfame', 'missing title')).toBeNull()
  })

  it('returns real non-PlayFame games for a no-results query', () => {
    const rescue = getSearchRescueSet('spindoo', 'dragonzzzz')

    expect(rescue?.query).toBe('dragonzzzz')
    expect(rescue?.games).toHaveLength(3)
    expect(rescue?.games.every((game) => game.thumbnailPath?.includes('/assets/images/spindoo/'))).toBe(true)
  })

  it('returns null for blank queries', () => {
    expect(getSearchRescueSet('megabonanza', '  ')).toBeNull()
  })
})
