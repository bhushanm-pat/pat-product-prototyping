export const BACKOFFICE_SEARCH_PARAM_KEYS = ['boc', 'bov', 'bop', 'boe', 'bomt', 'boat', 'boag', 'boai'] as const

export const BACKOFFICE_DETAIL_SEARCH_PARAM_KEYS = ['bov', 'bop', 'boe', 'bomt', 'boat', 'boag', 'boai'] as const

export const BACKOFFICE_NAVIGATION_STALE_PARAM_KEYS = [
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
] as const

export const VIEWPORT_SEARCH_PARAM_KEYS = ['w', 'vm'] as const

/**
 * Deletes a known group of search parameters from a URLSearchParams instance.
 *
 * @param searchParams Mutable URL search params to update.
 * @param keys Search-param keys to remove.
 */
export function deleteSearchParams(searchParams: URLSearchParams, keys: readonly string[]): void {
  keys.forEach((key) => {
    searchParams.delete(key)
  })
}
