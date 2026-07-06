/**
 * Profile URL State Applier
 *
 * Applies profile deep-link URL parameters (`section`, `guest`) to the
 * profile deep-link store.
 *
 * @module hooks/url-sync/profileApplier
 */

import type { UrlParams } from '@/utils/urlParams'
import { useProfileDeepLinkStore } from '@/app/stores/profile/useProfileDeepLinkStore'

/**
 * Applies profile deep-link URL parameters to the profile deep-link store.
 *
 * Writes `section` presence (raw value or null) and the `guest` flag so brand
 * profile surfaces and the prototype profile read from the store instead of
 * parsing the URL directly.
 *
 * @param params - Parsed URL parameters.
 */
export function applyProfileParams(params: Partial<UrlParams>) {
  const store = useProfileDeepLinkStore.getState()

  store.setRequestedSection(params.section ?? null)

  if (params.guest !== undefined) {
    store.setGuest(params.guest)
  }
}
