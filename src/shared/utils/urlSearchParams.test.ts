import { describe, expect, it } from 'vitest'
import {
  BACKOFFICE_DETAIL_SEARCH_PARAM_KEYS,
  BACKOFFICE_NAVIGATION_STALE_PARAM_KEYS,
  BACKOFFICE_SEARCH_PARAM_KEYS,
  deleteSearchParams,
  VIEWPORT_SEARCH_PARAM_KEYS,
} from '@/shared/utils/urlSearchParams'

describe('urlSearchParams helpers', () => {
  it('defines shared URL param groups used by share URL writers', () => {
    expect(BACKOFFICE_SEARCH_PARAM_KEYS).toEqual(['boc', 'bov', 'bop', 'boe', 'bomt', 'boat', 'boag', 'boai'])
    expect(BACKOFFICE_DETAIL_SEARCH_PARAM_KEYS).toEqual(['bov', 'bop', 'boe', 'bomt', 'boat', 'boag', 'boai'])
    expect(BACKOFFICE_NAVIGATION_STALE_PARAM_KEYS).toEqual([
      'bov',
      'bop',
      'boat',
      'boag',
      'boai',
      'boe',
      'bomt',
      'lp',
      'rp',
      'r',
    ])
    expect(VIEWPORT_SEARCH_PARAM_KEYS).toEqual(['w', 'vm'])
  })

  it('deletes only requested search params', () => {
    const searchParams = new URLSearchParams('boc=gaming&bov=x&boe=chainoffer&lp=0&r=%2Fhome&b=playfame')

    deleteSearchParams(searchParams, BACKOFFICE_DETAIL_SEARCH_PARAM_KEYS)

    expect(searchParams.get('boc')).toBe('gaming')
    expect(searchParams.get('lp')).toBe('0')
    expect(searchParams.get('r')).toBe('/home')
    expect(searchParams.get('b')).toBe('playfame')
    expect(searchParams.get('bov')).toBeNull()
    expect(searchParams.get('boe')).toBeNull()
  })
})
